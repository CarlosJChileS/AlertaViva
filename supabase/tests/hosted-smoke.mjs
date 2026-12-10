import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL;
const publicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
assert(url && publicKey, 'Run with node --env-file=.env.local supabase/tests/hosted-smoke.mjs');
const ref = new URL(url).hostname.split('.')[0];
assert.match(ref, /^[a-z]{20}$/);

function cli(args) {
  return execFileSync('supabase', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
}

const apiKeys = JSON.parse(cli(['projects', 'api-keys', `--remote=${ref}`, '--reveal', '--output-format', 'json']));
const entries = apiKeys.keys ?? apiKeys.api_keys ?? apiKeys;
const serviceEntry = entries.find(({ name }) => name === 'service_role') ?? entries.find(({ type }) => type === 'secret');
const serviceKey = serviceEntry?.api_key ?? serviceEntry?.value;
assert(serviceKey, 'No service key is available to provision temporary verified test users');

const makeClient = (key = publicKey) => createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const admin = makeClient(serviceKey);
const visitor = makeClient();
const author = makeClient();
const witness = makeClient();
const moderator = makeClient();
const outsider = makeClient();
const demo = process.argv.includes('--demo');
if (demo) process.loadEnvFile('.env.test.local');
const actors = [['AUTHOR', author], ['WITNESS', witness], ['MODERATOR', moderator]];
const testTag = randomUUID();
const accounts = [];
const temporaryUsers = [];
const reportIds = [];
let aidId;
let evidencePath;
let roleAuditTarget;
const reportInput = {
  category: 'flood', description: `[PRUEBA AUTOMATIZADA] Caso temporal ${testTag}`,
  latitude: -0.123456, longitude: -78.123456, severity: 'medium', city: 'Prueba de integración',
};

function ok(result, operation) {
  assert.ifError(result.error ? new Error(`${operation}: ${result.error.message}`) : null);
  return result.data;
}

function denied(result, operation, code = '42501') {
  assert.equal(result.error?.code, code, `${operation}: ${result.error?.message ?? 'succeeded unexpectedly'}`);
}

function managementQuery(query) {
  cli(['db', 'query', `--remote=${ref}`, '--yes', query]);
}

async function subscribed(channel) {
  await new Promise((resolve, reject) => {
    const deadline = setTimeout(() => reject(new Error(`Realtime subscription timed out: ${channel.topic}`)), 35_000);
    channel.on('system', {}, (payload) => {
      if (payload.extension !== 'postgres_changes') return;
      clearTimeout(deadline);
      if (payload.status === 'ok') resolve();
      else reject(new Error(payload.message ?? 'Postgres changes subscription failed'));
    });
    channel.subscribe((status, error) => {
      if (status !== 'CHANNEL_ERROR' && status !== 'TIMED_OUT') return;
      clearTimeout(deadline);
      reject(error ?? new Error(status));
    });
  });
}

async function received(events, match, operation) {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    const event = events.find(match);
    if (event) return event;
    await delay(100);
  }
  throw new Error(`Realtime event timed out: ${operation}`);
}

async function createUser(label, client) {
  const credentials = {
    email: `alertaviva-${label.toLowerCase()}-${testTag}@example.com`,
    password: `Qa7!${randomUUID()}`,
  };
  const { user } = ok(await admin.auth.admin.createUser({
    ...credentials, email_confirm: true,
    user_metadata: { display_name: `Prueba ${label}`, role: 'admin' },
  }), 'create verified test account');
  temporaryUsers.push(user.id);
  const signedIn = ok(await client.auth.signInWithPassword(credentials), `sign in ${label}`);
  assert.equal(signedIn.user.id, user.id);
  const profile = ok(await client.from('profiles').select('role').eq('id', user.id).single(), 'read own profile');
  assert.equal(profile.role, 'citizen', 'user metadata cannot set authorization');
  return { id: user.id, ...credentials };
}

async function verifyAdminRoles(realAccountId) {
  const scopedAdmin = makeClient();
  const targetClient = makeClient();
  const { id: adminId } = await createUser('DEMO-ADMIN', scopedAdmin);
  const { id: targetId } = await createUser('ROLE-TARGET', targetClient);
  roleAuditTarget = targetId;
  managementQuery(`insert into alertaviva_private.demo_members (user_id) values ('${adminId}'), ('${targetId}');
    update public.profiles set role = 'admin' where id = '${adminId}'`);

  const change = { p_profile_id: targetId, p_role: 'moderator' };
  denied(await author.rpc('set_profile_role', change), 'citizen admin mutation');
  denied(await moderator.rpc('set_profile_role', change), 'moderator admin mutation');
  denied(await scopedAdmin.rpc('set_profile_role', { ...change, p_profile_id: adminId }), 'admin cannot edit own role');
  denied(await scopedAdmin.rpc('set_profile_role', { ...change, p_profile_id: realAccountId }), 'demo admin cannot edit real role', 'P0002');
  denied(await scopedAdmin.rpc('set_profile_role', { ...change, p_role: 'invalid' }), 'invalid role', '22023');
  const profile = ok(await scopedAdmin.rpc('set_profile_role', change), 'admin promotes demo target');
  assert.equal(profile.role, 'moderator');
  ok(await scopedAdmin.rpc('set_profile_role', change), 'same role leaves audit unchanged');
  const { role } = ok(await targetClient.from('profiles').select('role').eq('id', targetId).single(), 'target sees changed role');
  assert.equal(role, 'moderator');
  const history = ok(await scopedAdmin.from('profile_role_history').select('changed_by,old_role,new_role,is_demo').eq('profile_id', targetId), 'admin reads audited change');
  assert.deepEqual(history, [{ changed_by: adminId, old_role: 'citizen', new_role: 'moderator', is_demo: true }]);
  assert.deepEqual(ok(await moderator.from('profile_role_history').select('id').eq('profile_id', targetId), 'moderator cannot read role audit'), []);
  console.log('PASS scoped admin role mutation, self and cross-scope denial, privilege denial, and audit history.');
}

try {
  for (const [label, client] of actors) {
    if (demo) {
      const credentials = {
        email: process.env[`ALERTAVIVA_TEST_${label}_EMAIL`],
        password: process.env[`ALERTAVIVA_TEST_${label}_PASSWORD`],
      };
      assert(credentials.email && credentials.password, `Missing ${label} demo credentials`);
      const session = ok(await client.auth.signInWithPassword(credentials), `sign in demo ${label}`);
      accounts.push({ id: session.user.id });
    } else {
      accounts.push(await createUser(label, client));
    }
    assert.equal(ok(await client.rpc('is_demo_session'), 'check session scope'), demo);
  }
  const [authorAccount, witnessAccount, moderatorAccount] = accounts;
  if (!demo) managementQuery(`update public.profiles set role = 'moderator' where id = '${moderatorAccount.id}'`);
  if (demo) {
    const realAccount = await createUser('REAL', outsider);
    managementQuery(`update public.profiles set role = 'moderator' where id = '${realAccount.id}'`);
    if (process.argv.includes('--roles')) await verifyAdminRoles(realAccount.id);
  }

  const visitorEvents = [];
  const witnessReports = [];
  const witnessAid = [];
  await Promise.all([
    subscribed(visitor.channel(`smoke-visitor-${testTag}`, { config: { broadcast: { replication_ready: true } } }).on('postgres_changes', {
      event: '*', schema: 'public', table: 'report_activity',
    }, (event) => visitorEvents.push(event))),
    subscribed(witness.channel(`smoke-witness-${testTag}`, { config: { broadcast: { replication_ready: true } } }).on('postgres_changes', {
      event: '*', schema: 'public', table: 'report_activity',
    }, (event) => witnessReports.push(event)).on('postgres_changes', {
      event: '*', schema: 'public', table: 'humanitarian_activity',
    }, (event) => witnessAid.push(event))),
  ]);

  function newestReportEvent(row, eventType) {
    return ({ eventType: actualType, new: activity }) => actualType === eventType && activity.report_id === row.id
      && Date.parse(activity.updated_at) === Date.parse(row.updated_at);
  }

  ok(await visitor.from('citizen_reports').select('id').limit(1), 'anonymous public read');
  denied(await visitor.from('citizen_reports').insert(reportInput), 'anonymous insert');
  denied(await author.from('profiles').update({ role: 'admin' }).eq('id', authorAccount.id), 'self role change');
  denied(await author.from('citizen_reports').insert({ ...reportInput, status: 'verified' }), 'forged report status');
  const report = ok(await author.from('citizen_reports').insert(reportInput).select().single(), 'create report');
  reportIds.push(report.id);
  assert.equal(report.user_id, authorAccount.id);
  assert.equal(report.latitude, -0.12);
  assert.equal(report.longitude, -78.12);
  assert.equal(report.is_demo, demo);
  if (!demo) await received(visitorEvents, newestReportEvent(report, 'INSERT'), 'visitor insert');
  const witnessInsert = await received(witnessReports, newestReportEvent(report, 'INSERT'), 'second account insert');
  assert.equal(witnessInsert.new.latitude, undefined, 'Realtime carries no location');
  const reloaded = ok(await witness.from('citizen_reports').select('id,latitude,longitude').eq('id', report.id).single(), 'read persisted report');
  assert.deepEqual(reloaded, { id: report.id, latitude: -0.12, longitude: -78.12 });
  if (demo) {
    assert.deepEqual(ok(await visitor.from('citizen_reports').select('id').eq('id', report.id), 'anonymous demo report isolation'), []);
    assert.deepEqual(ok(await outsider.from('report_activity').select('report_id').eq('report_id', report.id), 'real account demo feed isolation'), []);
    denied(await outsider.from('report_confirmations').insert({ report_id: report.id }), 'real corroboration of demo record');
    denied(await outsider.rpc('moderate_report', { p_report_id: report.id, p_status: 'verified' }), 'real moderator sees no demo report', 'P0002');
    const realReport = ok(await outsider.from('citizen_reports').insert(reportInput).select().single(), 'create separate public report');
    reportIds.push(realReport.id);
    await received(visitorEvents, newestReportEvent(realReport, 'INSERT'), 'only visitor real insert');
    assert(!visitorEvents.some(({ new: row }) => row.report_id === report.id));
    assert(!witnessReports.some(({ new: row }) => row.report_id === realReport.id));
    assert.deepEqual(ok(await witness.from('citizen_reports').select('id').eq('id', realReport.id), 'demo real report isolation'), []);
    denied(await moderator.rpc('moderate_report', { p_report_id: realReport.id, p_status: 'verified' }), 'demo moderator sees no real report', 'P0002');
  }

  evidencePath = `${authorAccount.id}/${report.id}/${randomUUID()}.jpg`;
  const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AP7//2Q==', 'base64');
  const options = { contentType: 'image/jpeg' };
  const rejectedForeignUpload = await witness.storage.from('report-evidence').upload(evidencePath, jpeg, options);
  assert(rejectedForeignUpload.error, 'the witness cannot upload evidence for someone else');
  ok(await author.storage.from('report-evidence').upload(evidencePath, jpeg, options), 'upload private evidence');
  ok(await author.from('report_images').insert({ report_id: report.id, object_path: evidencePath }), 'register private evidence');
  assert.deepEqual(ok(await witness.from('report_images').select('id').eq('report_id', report.id), 'evidence metadata is private'), []);
  const rejectedForeignLink = await witness.storage.from('report-evidence').createSignedUrl(evidencePath, 60);
  assert(rejectedForeignLink.error, 'the witness cannot sign a link to private evidence');
  if (demo) {
    const outsideLink = await outsider.storage.from('report-evidence').createSignedUrl(evidencePath, 60);
    assert(outsideLink.error, 'a real moderator cannot sign demo evidence');
  }
  const signedEvidence = ok(await moderator.storage.from('report-evidence').createSignedUrl(evidencePath, 60), 'moderator signs private evidence');
  assert.match(signedEvidence.signedUrl, /token=/);
  console.log('PASS private evidence upload, metadata RLS and signed URLs.');

  denied(await author.from('report_confirmations').insert({ report_id: report.id }), 'self confirmation');
  ok(await witness.from('report_confirmations').insert({ report_id: report.id }), 'witness confirmation');
  denied(await witness.from('report_confirmations').insert({ report_id: report.id }), 'duplicate confirmation', '23505');
  const hiddenConfirmations = ok(await author.from('report_confirmations').select('id').eq('report_id', report.id), 'read others confirmations');
  assert.deepEqual(hiddenConfirmations, []);
  const listViewer = demo ? witness : visitor;
  const corroborated = ok(await listViewer.from('citizen_reports').select('id,confirmation_count,status,updated_at').eq('id', report.id).single(), 'visible confirmation count');
  assert.equal(corroborated.confirmation_count, 1);
  assert.equal(corroborated.status, 'corroborated');
  await received(witnessReports, newestReportEvent(corroborated, 'UPDATE'), 'second account corroboration');

  denied(await witness.rpc('moderate_report', { p_report_id: report.id, p_status: 'verified' }), 'citizen moderation');
  const verified = ok(await moderator.rpc('moderate_report', { p_report_id: report.id, p_status: 'verified' }), 'moderator verifies');
  await received(witnessReports, newestReportEvent(verified, 'UPDATE'), 'second account moderation');
  const updated = ok(await witness.from('citizen_reports').select('status').eq('id', report.id).single(), 'witness refetches moderation');
  assert.equal(updated.status, 'verified');
  const moderated = ok(await moderator.from('citizen_reports').insert(reportInput).select().single(), 'moderator creates citizen report');
  reportIds.push(moderated.id);
  denied(await moderator.rpc('moderate_report', { p_report_id: moderated.id, p_status: 'verified' }), 'moderator reviewing own report');

  const rejected = ok(await moderator.rpc('moderate_report', { p_report_id: report.id, p_status: 'rejected' }), 'moderator rejects');
  const rejectionEvents = demo ? witnessReports : visitorEvents;
  await received(rejectionEvents, newestReportEvent(rejected, 'UPDATE'), 'invalidation on rejection');
  assert.deepEqual(ok(await listViewer.from('citizen_reports').select('id').eq('id', report.id), 'rejected hidden from general feed'), []);
  const witnessConfirmation = ok(await witness.from('report_confirmations').select('user_id').eq('report_id', report.id).single(), 'own confirmation remains visible');
  assert.equal(witnessConfirmation.user_id, witnessAccount.id);
  if (!demo) {
    // Temporary users can be moved between scopes without affecting demo fixtures.
    managementQuery(`insert into alertaviva_private.demo_members (user_id) values ('${witnessAccount.id}')`);
    try {
      const previousScope = ok(await witness.from('report_confirmations').select('report_id').eq('report_id', report.id), 'read confirmations after scope change');
      assert.deepEqual(previousScope, []);
    } finally {
      managementQuery(`delete from alertaviva_private.demo_members where user_id = '${witnessAccount.id}'`);
    }
  }
  const moderationHistory = ok(await moderator.from('report_status_history').select('new_status').eq('report_id', report.id), 'moderator reads history');
  assert(moderationHistory.some(({ new_status }) => new_status === 'rejected'));
  assert.deepEqual(ok(await witness.from('report_status_history').select('id').eq('report_id', report.id), 'history is private'), []);
  console.log(`PASS ${demo ? 'isolated demo' : 'public'} Auth, reports, approximate coordinates, Realtime, corroboration, moderation and RLS.`);

  const aid = ok(await author.from('humanitarian_requests').insert({
    category: 'water', description: `[PRUEBA AUTOMATIZADA] Ayuda temporal ${testTag}`,
    quantity: 5, unit: 'litros', latitude: -0.123456, longitude: -78.123456,
  }).select().single(), 'create humanitarian request');
  aidId = aid.id;
  assert.equal(aid.latitude, -0.12);
  assert.equal(aid.is_demo, demo);
  await received(witnessAid, ({ eventType, new: row }) => eventType === 'INSERT' && row.request_id === aid.id, 'assistance creation');
  if (demo) {
    assert.deepEqual(ok(await visitor.from('humanitarian_requests').select('id').eq('id', aid.id), 'anonymous demo aid isolation'), []);
    denied(await outsider.rpc('offer_resources', { p_request_id: aid.id, p_quantity: 1 }), 'real offer against demo aid', '22023');
  }
  const offer = ok(await witness.rpc('offer_resources', { p_request_id: aid.id, p_quantity: 4 }), 'offer resources');
  denied(await witness.rpc('offer_resources', { p_request_id: aid.id, p_quantity: 1 }), 'duplicate offer', '23505');
  denied(await moderator.rpc('offer_resources', { p_request_id: aid.id, p_quantity: 2 }), 'overcommitted quantity', '22023');
  denied(await witness.rpc('record_delivery', { p_offer_id: offer.id, p_quantity: 1 }), 'offer author cannot mark delivery');
  ok(await author.rpc('record_delivery', { p_offer_id: offer.id, p_quantity: 3 }), 'request author records delivery');
  denied(await moderator.rpc('record_delivery', { p_offer_id: offer.id, p_quantity: 2 }), 'delivery exceeds offer', '22023');
  const aidSummary = ok(await listViewer.from('humanitarian_requests').select('committed_quantity,delivered_quantity').eq('id', aid.id).single(), 'visible assistance progress');
  assert.deepEqual(aidSummary, { committed_quantity: 4, delivered_quantity: 3 });
  console.log('PASS humanitarian requests, commitments, duplicate protection, delivery authorization and quantity constraints.');
} finally {
  await Promise.allSettled([visitor.removeAllChannels(), witness.removeAllChannels()]);
  if (evidencePath) ok(await admin.storage.from('report-evidence').remove([evidencePath]), 'remove test evidence');
  if (reportIds.length) {
    const ids = reportIds.map((id) => `'${id}'`).join(',');
    managementQuery(`delete from public.citizen_reports where id in (${ids}); delete from public.report_activity where report_id in (${ids})`);
  }
  if (aidId) managementQuery(`delete from public.humanitarian_requests where id = '${aidId}'; delete from public.humanitarian_activity where request_id = '${aidId}'`);
  if (roleAuditTarget) managementQuery(`delete from public.profile_role_history where profile_id = '${roleAuditTarget}'`);
  for (const id of temporaryUsers) ok(await admin.auth.admin.deleteUser(id), 'delete temporary test account');
}
