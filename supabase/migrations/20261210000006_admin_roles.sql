create table public.profile_role_history (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  changed_by uuid references public.profiles(id) on delete set null,
  old_role text not null,
  new_role text not null,
  is_demo boolean not null,
  created_at timestamptz not null default now()
);
create index profile_role_history_profile_idx on public.profile_role_history(profile_id);
create index profile_role_history_actor_idx on public.profile_role_history(changed_by);
alter table public.profile_role_history enable row level security;
revoke all on public.profile_role_history from anon, authenticated;
grant select on public.profile_role_history to authenticated;

create function alertaviva_private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
revoke all on function alertaviva_private.is_admin() from public, anon, authenticated;
grant execute on function alertaviva_private.is_admin() to authenticated;

create policy profile_role_history_read on public.profile_role_history for select to authenticated
  using ((select alertaviva_private.is_admin()) and is_demo = (select alertaviva_private.is_demo_user()));

create function alertaviva_private.set_profile_role(p_profile_id uuid, p_role text)
returns public.profiles language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  demo_session boolean := alertaviva_private.is_demo_user();
  target public.profiles;
  previous_role text;
begin
  if not alertaviva_private.is_admin() then
    raise exception 'Se requiere autorización de administración' using errcode = '42501';
  end if;
  if p_profile_id is null or p_role is null or p_role not in ('citizen', 'moderator', 'admin') then
    raise exception 'Perfil o rol inválido' using errcode = '22023';
  end if;
  if p_profile_id = actor then
    raise exception 'Otro administrador debe gestionar el rol de tu cuenta' using errcode = '42501';
  end if;
  if demo_session <> exists (select 1 from alertaviva_private.demo_members where user_id = p_profile_id) then
    raise exception 'Perfil no encontrado' using errcode = 'P0002';
  end if;

  -- Serialize role changes that involve the same actor or target, in a stable order.
  perform 1 from public.profiles where id in (actor, p_profile_id) order by id for update;
  if not alertaviva_private.is_admin() then
    raise exception 'Se requiere autorización de administración' using errcode = '42501';
  end if;

  select * into target from public.profiles where id = p_profile_id;
  if not found then
    raise exception 'Perfil no encontrado' using errcode = 'P0002';
  end if;
  if target.role = p_role then
    return target;
  end if;
  previous_role := target.role;

  update public.profiles set role = p_role where id = p_profile_id returning * into target;
  insert into public.profile_role_history (profile_id, changed_by, old_role, new_role, is_demo)
  values (p_profile_id, actor, previous_role, p_role, demo_session);
  return target;
end;
$$;
revoke all on function alertaviva_private.set_profile_role(uuid, text) from public, anon, authenticated;
grant execute on function alertaviva_private.set_profile_role(uuid, text) to authenticated;

create function public.set_profile_role(p_profile_id uuid, p_role text)
returns public.profiles language sql set search_path = '' as $$
  select alertaviva_private.set_profile_role(p_profile_id, p_role);
$$;
revoke all on function public.set_profile_role(uuid, text) from public, anon, authenticated;
grant execute on function public.set_profile_role(uuid, text) to authenticated;
