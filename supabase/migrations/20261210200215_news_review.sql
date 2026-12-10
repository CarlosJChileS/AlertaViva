alter table alertaviva_private.news_scan_inbox
  add column status text not null default 'pending' check (status in ('pending', 'published', 'dismissed')),
  add column reviewed_at timestamptz,
  add column reviewed_by uuid references public.profiles(id) on delete set null,
  add constraint news_scan_review_consistent check (
    (status = 'pending' and reviewed_at is null and reviewed_by is null)
    or (status in ('published', 'dismissed') and reviewed_at is not null)
  );

create index news_scan_inbox_recent_idx on alertaviva_private.news_scan_inbox (discovered_at desc, canonical_url);

create table public.published_news (
  canonical_url text primary key references alertaviva_private.news_scan_inbox(canonical_url),
  source text not null,
  title text not null,
  published_at timestamptz not null,
  summary text not null check (char_length(summary) between 1 and 1200 and summary ~ '[^[:space:]]'),
  category text not null check (category in (
    'rain', 'bridge', 'road', 'flood', 'overflow', 'landslide', 'river', 'watch', 'aidGap', 'service', 'coast', 'earthquake', 'other'
  )),
  canton text not null check (char_length(canton) between 1 and 120 and canton ~ '[^[:space:]]'),
  latitude double precision not null check (latitude between -2.0 and 0.65),
  longitude double precision not null check (longitude between -81.25 and -79.15)
);

create index published_news_recent_idx on public.published_news (published_at desc, canonical_url);
alter table public.published_news enable row level security;
revoke all on public.published_news from public, anon, authenticated, service_role;
grant select on public.published_news to anon, authenticated;
create policy published_news_public_read on public.published_news for select to anon, authenticated using (true);

create function alertaviva_private.list_news_review()
returns table (
  canonical_url text,
  source text,
  title text,
  published_at timestamptz,
  discovered_at timestamptz,
  status text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not alertaviva_private.is_moderator() or alertaviva_private.is_demo_user() then
    raise exception 'Se requiere moderación del entorno público' using errcode = '42501';
  end if;

  return query
    select n.canonical_url, n.source, n.title, n.published_at, n.discovered_at, n.status
    from alertaviva_private.news_scan_inbox as n
    order by n.discovered_at desc, n.canonical_url
    limit 100;
end;
$$;

create function public.list_news_review()
returns table (
  canonical_url text,
  source text,
  title text,
  published_at timestamptz,
  discovered_at timestamptz,
  status text
)
language sql stable set search_path = ''
as $$
  select * from alertaviva_private.list_news_review();
$$;

create function alertaviva_private.review_news_candidate(
  p_url text,
  p_action text,
  p_summary text,
  p_category text,
  p_canton text,
  p_latitude double precision,
  p_longitude double precision
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  candidate alertaviva_private.news_scan_inbox;
  target_status text;
begin
  if not alertaviva_private.is_moderator() or alertaviva_private.is_demo_user() then
    raise exception 'Se requiere moderación del entorno público' using errcode = '42501';
  end if;
  perform 1 from public.profiles where id = actor for share;
  if not alertaviva_private.is_moderator() or alertaviva_private.is_demo_user() then
    raise exception 'Se requiere moderación del entorno público' using errcode = '42501';
  end if;

  if p_url is null or p_url = '' or p_action is null or p_action not in ('publish', 'dismiss') then
    raise exception 'URL o acción editorial inválida' using errcode = '22023';
  end if;
  target_status := case p_action when 'publish' then 'published' else 'dismissed' end;

  select * into candidate
    from alertaviva_private.news_scan_inbox where canonical_url = p_url for update;
  if not found then
    raise exception 'Candidato no encontrado' using errcode = 'P0002';
  end if;
  if candidate.status = target_status then
    return target_status;
  end if;
  if candidate.status <> 'pending' then
    raise exception 'El candidato ya tiene una decisión editorial' using errcode = '55000';
  end if;

  if p_action = 'publish' then
    begin
      insert into public.published_news (
        canonical_url, source, title, published_at, summary, category, canton, latitude, longitude
      ) values (
        candidate.canonical_url, candidate.source, candidate.title, candidate.published_at,
        btrim(p_summary), p_category, btrim(p_canton), p_latitude, p_longitude
      );
    exception when check_violation or not_null_violation then
      raise exception 'Completa el resumen, categoría, cantón y coordenadas de Manabí' using errcode = '22023';
    end;
  end if;

  update alertaviva_private.news_scan_inbox
    set status = target_status, reviewed_at = clock_timestamp(), reviewed_by = actor
    where canonical_url = candidate.canonical_url;
  return target_status;
end;
$$;

create function public.review_news_candidate(
  p_url text,
  p_action text,
  p_summary text default null,
  p_category text default null,
  p_canton text default null,
  p_latitude double precision default null,
  p_longitude double precision default null
)
returns text
language sql set search_path = ''
as $$
  select alertaviva_private.review_news_candidate(p_url, p_action, p_summary, p_category, p_canton, p_latitude, p_longitude);
$$;

revoke execute on function alertaviva_private.list_news_review(), public.list_news_review() from public, anon, authenticated, service_role;
grant execute on function alertaviva_private.list_news_review(), public.list_news_review() to authenticated;

revoke execute on function
  alertaviva_private.review_news_candidate(text, text, text, text, text, double precision, double precision),
  public.review_news_candidate(text, text, text, text, text, double precision, double precision)
  from public, anon, authenticated, service_role;
grant execute on function
  alertaviva_private.review_news_candidate(text, text, text, text, text, double precision, double precision),
  public.review_news_candidate(text, text, text, text, text, double precision, double precision)
  to authenticated;
