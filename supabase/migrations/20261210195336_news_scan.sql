create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists pgcrypto with schema extensions;

create table alertaviva_private.news_scan_inbox (
  canonical_url text primary key check (char_length(canonical_url) between 12 and 1024 and canonical_url like 'https://%'),
  source text not null check (source in ('prefectura-manabi', 'sngr', 'el-diario', 'manabi-noticias')),
  title text not null check (char_length(title) between 1 and 300),
  published_at timestamptz not null,
  discovered_at timestamptz not null default now()
);

alter table alertaviva_private.news_scan_inbox enable row level security;
revoke all on alertaviva_private.news_scan_inbox from public, anon, authenticated, service_role;

create function public.ingest_news_scan(p_items jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
begin
  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Expected an array';
  end if;
  if jsonb_array_length(p_items) > 200 then
    raise exception 'Too many inbox candidates';
  end if;

  insert into alertaviva_private.news_scan_inbox (canonical_url, source, title, published_at)
  select item.canonical_url, item.source, item.title, item.published_at
  from jsonb_to_recordset(p_items) as item(canonical_url text, source text, title text, published_at timestamptz)
  on conflict (canonical_url) do nothing;

  get diagnostics inserted_count = row_count;
  return inserted_count;
end;
$$;

revoke execute on function public.ingest_news_scan(jsonb) from public, anon, authenticated;
grant execute on function public.ingest_news_scan(jsonb) to service_role;

create function alertaviva_private.enqueue_news_scan()
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  project_url text;
  signing_key text;
  issued_at text := floor(extract(epoch from clock_timestamp()))::bigint::text;
begin
  select decrypted_secret into project_url from vault.decrypted_secrets where name = 'alertaviva_news_scan_project_url';
  select decrypted_secret into signing_key from vault.decrypted_secrets where name = 'alertaviva_news_scan_signing_key';

  if project_url is null or signing_key is null then
    return null;
  end if;
  if project_url !~ '^https://[a-z]{20}\.supabase\.co$' then
    raise exception 'Invalid news-scan project URL';
  end if;

  return net.http_post(
    url := project_url || '/functions/v1/news-scan',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-news-scan-timestamp', issued_at,
      'x-news-scan-signature', encode(extensions.hmac('alertaviva-news-scan:' || issued_at, signing_key, 'sha256'), 'hex')
    ),
    timeout_milliseconds := 30000
  );
end;
$$;

revoke execute on function alertaviva_private.enqueue_news_scan() from public, anon, authenticated, service_role;

select cron.schedule('alertaviva-news-scan', '*/30 * * * *', 'select alertaviva_private.enqueue_news_scan()');
