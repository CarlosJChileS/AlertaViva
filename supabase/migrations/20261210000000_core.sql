create schema alertaviva_private;
revoke all on schema alertaviva_private from public;
grant usage on schema alertaviva_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Ciudadano' check (char_length(btrim(display_name)) between 1 and 80),
  role text not null default 'citizen' check (role in ('citizen', 'moderator', 'admin')),
  created_at timestamptz not null default now()
);

create table public.citizen_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (category in (
    'flood', 'flooded_street', 'river_overflow', 'blocked_road', 'affected_home',
    'landslide', 'service_interruption', 'affected_animals'
  )),
  description text not null check (char_length(btrim(description)) between 10 and 1000),
  country_code text not null default 'EC' check (country_code ~ '^[A-Z]{2}$'),
  region text check (char_length(btrim(region)) between 1 and 100),
  city text check (char_length(btrim(city)) between 1 and 100),
  latitude numeric(6,3) not null check (latitude between -90 and 90),
  longitude numeric(6,3) not null check (longitude between -180 and 180),
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'pending' check (status in ('pending', 'corroborated', 'verified', 'resolved', 'rejected')),
  confirmation_count integer not null default 0 check (confirmation_count >= 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_confirmations (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.citizen_reports(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (report_id, user_id)
);

create table public.report_status_history (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.citizen_reports(id) on delete cascade,
  changed_by uuid references auth.users(id) on delete set null,
  old_status text not null,
  new_status text not null,
  created_at timestamptz not null default now()
);

-- Moderation can hide a report. This public event carries only the row identifier
-- and stays readable so a visitor can remove the hidden report from the map.
create table public.report_activity (
  report_id uuid primary key,
  updated_at timestamptz not null default now()
);

create index citizen_reports_user_idx on public.citizen_reports(user_id);
create index citizen_reports_recent_idx on public.citizen_reports(created_at desc);
create index report_confirmations_user_idx on public.report_confirmations(user_id);
create index report_status_history_report_idx on public.report_status_history(report_id, created_at desc);
create index report_status_history_changed_by_idx on public.report_status_history(changed_by);

alter table public.profiles enable row level security;
alter table public.citizen_reports enable row level security;
alter table public.report_confirmations enable row level security;
alter table public.report_status_history enable row level security;
alter table public.report_activity enable row level security;

revoke all on public.profiles, public.citizen_reports, public.report_confirmations,
  public.report_status_history, public.report_activity from anon, authenticated;
grant select on public.citizen_reports, public.report_activity to anon, authenticated;
grant select on public.profiles, public.report_confirmations, public.report_status_history to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant insert (category, description, country_code, region, city, latitude, longitude, severity)
  on public.citizen_reports to authenticated;
grant insert (report_id) on public.report_confirmations to authenticated;

create function alertaviva_private.is_moderator()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role in ('moderator', 'admin')
  );
$$;
revoke all on function alertaviva_private.is_moderator() from public, anon, authenticated;
grant execute on function alertaviva_private.is_moderator() to authenticated;

create policy profiles_read_self on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy reports_public_read on public.citizen_reports for select to anon, authenticated
  using (status <> 'rejected');
create policy reports_private_read on public.citizen_reports for select to authenticated
  using (user_id = (select auth.uid()) or (select alertaviva_private.is_moderator()));
create policy reports_create_own on public.citizen_reports for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending' and confirmation_count = 0 and not is_demo);
create policy confirmations_read_own on public.report_confirmations for select to authenticated
  using (user_id = (select auth.uid()));
create policy confirmations_create_own on public.report_confirmations for insert to authenticated
  with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.citizen_reports r
      where r.id = report_id and r.user_id <> (select auth.uid())
        and r.status in ('pending', 'corroborated', 'verified')
        and not r.is_demo
    )
  );
create policy moderation_history_read on public.report_status_history for select to authenticated
  using ((select alertaviva_private.is_moderator()));
create policy report_activity_read on public.report_activity for select to anon, authenticated using (true);

create function alertaviva_private.create_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 80), ''), 'Ciudadano'));
  return new;
end;
$$;
revoke all on function alertaviva_private.create_profile() from public, anon, authenticated;
create trigger create_alertaviva_profile after insert on auth.users
for each row execute function alertaviva_private.create_profile();

insert into public.profiles (id, display_name)
select id, coalesce(nullif(left(btrim(raw_user_meta_data ->> 'display_name'), 80), ''), 'Ciudadano')
from auth.users on conflict (id) do nothing;

create function alertaviva_private.touch_report()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function alertaviva_private.touch_report() from public, anon, authenticated;
create trigger touch_report before update on public.citizen_reports
for each row execute function alertaviva_private.touch_report();

create function alertaviva_private.publish_report_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    delete from public.report_activity where report_id = old.id;
    return old;
  end if;

  if tg_op = 'UPDATE' then
    if new.status is distinct from old.status then
      insert into public.report_status_history (report_id, changed_by, old_status, new_status)
      values (new.id, auth.uid(), old.status, new.status);
    end if;
  end if;

  insert into public.report_activity (report_id, updated_at) values (new.id, new.updated_at)
  on conflict (report_id) do update set updated_at = excluded.updated_at;
  return new;
end;
$$;
revoke all on function alertaviva_private.publish_report_activity() from public, anon, authenticated;
create trigger publish_report_activity after insert or update or delete on public.citizen_reports
for each row execute function alertaviva_private.publish_report_activity();

create function alertaviva_private.count_report_confirmation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.citizen_reports
    set confirmation_count = confirmation_count - 1,
        status = case when status = 'corroborated' and confirmation_count = 1 then 'pending' else status end
    where id = old.report_id;
    return old;
  end if;

  -- The update locks the report and rechecks the status after concurrent moderation.
  update public.citizen_reports
  set confirmation_count = confirmation_count + 1,
      status = case when status = 'pending' then 'corroborated' else status end
  where id = new.report_id and user_id <> new.user_id and not is_demo
    and status in ('pending', 'corroborated', 'verified');

  if not found then
    raise exception 'Este reporte no admite corroboraciones' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function alertaviva_private.count_report_confirmation() from public, anon, authenticated;
create trigger count_report_confirmation after insert or delete on public.report_confirmations
for each row execute function alertaviva_private.count_report_confirmation();

create function alertaviva_private.moderate_report(p_report_id uuid, p_status text)
returns public.citizen_reports language plpgsql security definer set search_path = '' as $$
declare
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
  where id = p_report_id returning * into changed_report;

  if not found then
    raise exception 'Reporte no encontrado' using errcode = 'P0002';
  end if;
  return changed_report;
end;
$$;
revoke all on function alertaviva_private.moderate_report(uuid, text) from public, anon, authenticated;
grant execute on function alertaviva_private.moderate_report(uuid, text) to authenticated;

create function public.moderate_report(p_report_id uuid, p_status text)
returns public.citizen_reports language sql set search_path = '' as $$
  select alertaviva_private.moderate_report(p_report_id, p_status);
$$;
revoke all on function public.moderate_report(uuid, text) from public, anon, authenticated;
grant execute on function public.moderate_report(uuid, text) to authenticated;

alter publication supabase_realtime add table public.citizen_reports, public.report_activity;
