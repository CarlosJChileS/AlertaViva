create table alertaviva_private.demo_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table alertaviva_private.demo_members enable row level security;

create function alertaviva_private.is_demo_user()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from alertaviva_private.demo_members where user_id = (select auth.uid()));
$$;
revoke all on function alertaviva_private.is_demo_user() from public, anon, authenticated;
grant execute on function alertaviva_private.is_demo_user() to authenticated;

create function public.is_demo_session()
returns boolean language sql stable set search_path = '' as $$
  select alertaviva_private.is_demo_user();
$$;
revoke all on function public.is_demo_session() from public, anon, authenticated;
grant execute on function public.is_demo_session() to authenticated;

alter table public.citizen_reports alter column is_demo set default alertaviva_private.is_demo_user();
alter table public.report_activity add column is_demo boolean not null default false;
alter table public.report_activity add column removed boolean not null default false;
update public.report_activity a set is_demo = r.is_demo from public.citizen_reports r where a.report_id = r.id;

drop policy reports_public_read on public.citizen_reports;
drop policy reports_private_read on public.citizen_reports;
create policy reports_public_read on public.citizen_reports for select to anon
  using (not is_demo and status <> 'rejected');
create policy reports_scoped_read on public.citizen_reports for select to authenticated
  using (is_demo = (select alertaviva_private.is_demo_user()) and (
    status <> 'rejected' or user_id = (select auth.uid()) or (select alertaviva_private.is_moderator())
  ));
alter policy reports_create_own on public.citizen_reports
  with check (user_id = (select auth.uid()) and status = 'pending' and confirmation_count = 0
    and is_demo = (select alertaviva_private.is_demo_user()));
alter policy confirmations_create_own on public.report_confirmations
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.citizen_reports r where r.id = report_id and r.user_id <> (select auth.uid())
      and r.status in ('pending', 'corroborated', 'verified')
  ));
alter policy moderation_history_read on public.report_status_history using (
  (select alertaviva_private.is_moderator())
  and exists (select 1 from public.citizen_reports r where r.id = report_id)
);

drop policy report_activity_read on public.report_activity;
create policy report_activity_public_read on public.report_activity for select to anon using (not is_demo);
create policy report_activity_scoped_read on public.report_activity for select to authenticated
  using (is_demo = (select alertaviva_private.is_demo_user()));

create or replace function alertaviva_private.publish_report_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Realtime DELETE events bypass RLS. Publish a scoped update for a removed report.
  if tg_op = 'DELETE' then
    update public.report_activity set updated_at = clock_timestamp(), removed = true where report_id = old.id;
    return old;
  end if;

  if tg_op = 'UPDATE' then
    if new.status is distinct from old.status then
      insert into public.report_status_history (report_id, changed_by, old_status, new_status)
      values (new.id, auth.uid(), old.status, new.status);
    end if;
  end if;

  insert into public.report_activity (report_id, updated_at, is_demo) values (new.id, new.updated_at, new.is_demo)
  on conflict (report_id) do update set updated_at = excluded.updated_at, is_demo = excluded.is_demo, removed = false;
  return new;
end;
$$;

create or replace function alertaviva_private.count_report_confirmation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.citizen_reports
    set confirmation_count = confirmation_count - 1,
        status = case when status = 'corroborated' and confirmation_count = 1 then 'pending' else status end
    where id = old.report_id;
    return old;
  end if;

  update public.citizen_reports
  set confirmation_count = confirmation_count + 1,
      status = case when status = 'pending' then 'corroborated' else status end
  where id = new.report_id and user_id <> new.user_id
    and is_demo = alertaviva_private.is_demo_user()
    and status in ('pending', 'corroborated', 'verified');
  if not found then
    raise exception 'Este reporte no admite corroboraciones' using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function alertaviva_private.moderate_report(p_report_id uuid, p_status text)
returns public.citizen_reports language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  demo_session boolean := alertaviva_private.is_demo_user();
  changed_report public.citizen_reports;
begin
  if not alertaviva_private.is_moderator() then
    raise exception 'Se requiere autorización de moderación' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('pending', 'verified', 'resolved', 'rejected') then
    raise exception 'Estado de moderación inválido' using errcode = '22023';
  end if;

  update public.citizen_reports
  set status = case when p_status = 'pending' and confirmation_count > 0 then 'corroborated' else p_status end
  where id = p_report_id and user_id <> actor and is_demo = demo_session returning * into changed_report;

  if not found then
    if exists (select 1 from public.citizen_reports where id = p_report_id and user_id = actor and is_demo = demo_session) then
      raise exception 'Otro moderador debe revisar los reportes propios' using errcode = '42501';
    end if;
    raise exception 'Reporte no encontrado' using errcode = 'P0002';
  end if;
  return changed_report;
end;
$$;

alter policy report_images_read on public.report_images using (
  (user_id = (select auth.uid()) or (select alertaviva_private.is_moderator()))
  and exists (select 1 from public.citizen_reports r where r.id = report_id)
);
alter policy report_evidence_read on storage.objects using (
  bucket_id = 'report-evidence' and (
    split_part(name, '/', 1) = (select auth.uid())::text or (select alertaviva_private.is_moderator())
  ) and exists (select 1 from public.citizen_reports r where r.id::text = split_part(name, '/', 2))
);

alter table public.humanitarian_requests add column is_demo boolean not null default false;
alter table public.humanitarian_requests alter column is_demo set default alertaviva_private.is_demo_user();
drop policy humanitarian_requests_read on public.humanitarian_requests;
create policy humanitarian_requests_public_read on public.humanitarian_requests for select to anon using (not is_demo);
create policy humanitarian_requests_scoped_read on public.humanitarian_requests for select to authenticated
  using (is_demo = (select alertaviva_private.is_demo_user()));
alter policy humanitarian_requests_create on public.humanitarian_requests with check (
  user_id = (select auth.uid()) and status = 'open' and committed_quantity = 0 and delivered_quantity = 0
    and is_demo = (select alertaviva_private.is_demo_user())
);
alter policy humanitarian_offers_read on public.humanitarian_offers using (
  exists (select 1 from public.humanitarian_requests r where r.id = request_id and (
    r.user_id = (select auth.uid()) or humanitarian_offers.user_id = (select auth.uid())
      or (select alertaviva_private.is_moderator())
  ))
);

create or replace function alertaviva_private.offer_resources(p_request_id uuid, p_quantity numeric)
returns public.humanitarian_offers language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  created_offer public.humanitarian_offers;
begin
  if actor is null then
    raise exception 'Se requiere autenticación' using errcode = '42501';
  end if;
  if p_quantity is null or not (p_quantity > 0 and p_quantity <= 1000000 and p_quantity = trunc(p_quantity, 2)) then
    raise exception 'Cantidad inválida' using errcode = '22023';
  end if;

  update public.humanitarian_requests
  set committed_quantity = committed_quantity + p_quantity, updated_at = clock_timestamp()
  where id = p_request_id and user_id <> actor and status = 'open' and is_demo = alertaviva_private.is_demo_user()
    and p_quantity <= quantity - committed_quantity;
  if not found then
    raise exception 'La solicitud no admite esta cantidad' using errcode = '22023';
  end if;

  insert into public.humanitarian_offers (request_id, user_id, quantity)
  values (p_request_id, actor, p_quantity) returning * into created_offer;
  return created_offer;
end;
$$;

create or replace function alertaviva_private.record_delivery(p_offer_id uuid, p_quantity numeric)
returns public.humanitarian_offers language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  target_request_id uuid;
  changed_offer public.humanitarian_offers;
begin
  if actor is null then
    raise exception 'Se requiere autenticación' using errcode = '42501';
  end if;
  if p_quantity is null or not (p_quantity > 0 and p_quantity <= 1000000 and p_quantity = trunc(p_quantity, 2)) then
    raise exception 'Cantidad inválida' using errcode = '22023';
  end if;

  select request_id into target_request_id from public.humanitarian_offers where id = p_offer_id;
  perform 1 from public.humanitarian_requests r
  where r.id = target_request_id and r.status = 'open' and r.is_demo = alertaviva_private.is_demo_user()
    and (r.user_id = actor or alertaviva_private.is_moderator()) for update;
  if not found then
    raise exception 'La solicitud no admite entregas de esta cuenta' using errcode = '42501';
  end if;

  update public.humanitarian_offers set delivered_quantity = delivered_quantity + p_quantity
  where id = p_offer_id and p_quantity <= quantity - delivered_quantity
  returning * into changed_offer;
  if not found then
    raise exception 'La entrega supera la cantidad comprometida' using errcode = '22023';
  end if;

  update public.humanitarian_requests
  set delivered_quantity = delivered_quantity + p_quantity,
      status = case when delivered_quantity + p_quantity = quantity then 'fulfilled' else status end,
      updated_at = clock_timestamp()
  where id = target_request_id;
  return changed_offer;
end;
$$;

create table public.humanitarian_activity (
  request_id uuid primary key,
  is_demo boolean not null,
  updated_at timestamptz not null,
  removed boolean not null default false
);
alter table public.humanitarian_activity enable row level security;
revoke all on public.humanitarian_activity from anon, authenticated;
grant select on public.humanitarian_activity to anon, authenticated;
create policy humanitarian_activity_public_read on public.humanitarian_activity for select to anon using (not is_demo);
create policy humanitarian_activity_scoped_read on public.humanitarian_activity for select to authenticated
  using (is_demo = (select alertaviva_private.is_demo_user()));

create function alertaviva_private.publish_humanitarian_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.humanitarian_activity set updated_at = clock_timestamp(), removed = true where request_id = old.id;
    return old;
  end if;

  insert into public.humanitarian_activity (request_id, is_demo, updated_at) values (new.id, new.is_demo, new.updated_at)
  on conflict (request_id) do update set updated_at = excluded.updated_at, is_demo = excluded.is_demo, removed = false;
  return new;
end;
$$;
revoke all on function alertaviva_private.publish_humanitarian_activity() from public, anon, authenticated;
create trigger publish_humanitarian_activity after insert or update or delete on public.humanitarian_requests
for each row execute function alertaviva_private.publish_humanitarian_activity();

insert into public.humanitarian_activity (request_id, is_demo, updated_at)
select id, is_demo, updated_at from public.humanitarian_requests;

-- No direct table publication. Deletes on scoped feeds are also excluded.
alter publication supabase_realtime drop table public.citizen_reports, public.humanitarian_requests;
alter publication supabase_realtime add table public.humanitarian_activity;
alter publication supabase_realtime set (publish = 'insert, update');
