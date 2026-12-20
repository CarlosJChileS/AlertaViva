create table public.volunteer_groups (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  is_demo boolean not null default alertaviva_private.is_demo_user(),
  name text not null check (char_length(btrim(name)) between 3 and 80),
  province text not null check (province in (
    'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'El Oro', 'Esmeraldas', 'Galápagos',
    'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo', 'Orellana', 'Pastaza',
    'Pichincha', 'Santa Elena', 'Santo Domingo de los Tsáchilas', 'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe'
  )),
  canton text not null check (char_length(btrim(canton)) between 2 and 90),
  category text not null check (category in ('collection', 'distribution', 'remote', 'animals', 'cleanup')),
  activity text not null check (char_length(btrim(activity)) between 10 and 500),
  schedule text check (char_length(btrim(schedule)) between 1 and 120),
  capacity int not null check (capacity between 1 and 500),
  member_count int not null default 0 check (member_count >= 0 and member_count <= capacity),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create index volunteer_groups_organizer on public.volunteer_groups (organizer_id);
create index volunteer_groups_public_directory on public.volunteer_groups (is_demo, province, created_at desc);

create table public.volunteer_memberships (
  group_id uuid not null references public.volunteer_groups(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (group_id, user_id)
);

create index volunteer_memberships_user on public.volunteer_memberships (user_id);

alter table public.volunteer_groups enable row level security;
alter table public.volunteer_memberships enable row level security;

revoke all on public.volunteer_groups, public.volunteer_memberships from public, anon, authenticated;
grant select (id) on public.volunteer_groups to authenticated;
grant insert (name, province, canton, category, activity, schedule, capacity) on public.volunteer_groups to authenticated;
grant update (name, province, canton, category, activity, schedule, capacity, is_open) on public.volunteer_groups to authenticated;
grant select (group_id), insert (group_id), delete on public.volunteer_memberships to authenticated;

create policy volunteer_group_read_own on public.volunteer_groups for select to authenticated
  using (organizer_id = (select auth.uid()) and is_demo = (select alertaviva_private.is_demo_user()));
create policy volunteer_group_create on public.volunteer_groups for insert to authenticated
  with check (organizer_id = (select auth.uid()) and is_demo = (select alertaviva_private.is_demo_user()));
create policy volunteer_group_edit on public.volunteer_groups for update to authenticated
  using (organizer_id = (select auth.uid()) and is_demo = (select alertaviva_private.is_demo_user()))
  with check (organizer_id = (select auth.uid()) and is_demo = (select alertaviva_private.is_demo_user()));

create policy volunteer_member_read_self on public.volunteer_memberships for select to authenticated
  using (user_id = (select auth.uid()));
create policy volunteer_member_join_self on public.volunteer_memberships for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy volunteer_member_leave_self on public.volunteer_memberships for delete to authenticated
  using (user_id = (select auth.uid()));

create function alertaviva_private.adjust_volunteer_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.volunteer_groups
    set member_count = member_count + 1
    where id = new.group_id
      and is_demo = alertaviva_private.is_demo_user()
      and is_open and member_count < capacity
      and organizer_id <> new.user_id;
    if not found then
      raise exception using errcode = '22023', message = 'El grupo ya no admite inscripciones.';
    end if;
  else
    update public.volunteer_groups
    set member_count = member_count - 1
    where id = old.group_id;
  end if;
  return null;
end;
$$;

revoke all on function alertaviva_private.adjust_volunteer_count() from public, anon, authenticated;
create trigger volunteer_membership_count
after insert or delete on public.volunteer_memberships
for each row execute function alertaviva_private.adjust_volunteer_count();

create type public.volunteer_listing as (
  id uuid, name text, province text, canton text, category text, activity text,
  schedule text, capacity int, member_count int, is_open boolean, is_owner boolean, joined boolean
);

create schema alertaviva_volunteer_private;
revoke all on schema alertaviva_volunteer_private from public;
grant usage on schema alertaviva_volunteer_private to anon, authenticated;

create function alertaviva_volunteer_private.list_volunteer_groups(p_province text)
returns setof public.volunteer_listing
language sql stable security definer set search_path = '' as $$
  select g.id, g.name, g.province, g.canton, g.category, g.activity, g.schedule,
    g.capacity, g.member_count, g.is_open, coalesce(g.organizer_id = actor.id, false), m.user_id is not null
  from public.volunteer_groups g
  cross join (select auth.uid() as id, alertaviva_private.is_demo_user() as demo) actor
  left join public.volunteer_memberships m on m.group_id = g.id and m.user_id = actor.id
  where g.is_demo = actor.demo
    and (p_province is null or g.province = p_province)
    and (g.is_open or g.organizer_id = actor.id or m.user_id is not null)
  order by g.is_open desc, g.created_at desc, g.id
  limit 200;
$$;

create function public.list_volunteer_groups(p_province text default null)
returns setof public.volunteer_listing
language sql stable set search_path = '' as $$
  select * from alertaviva_volunteer_private.list_volunteer_groups(p_province);
$$;

revoke all on function alertaviva_volunteer_private.list_volunteer_groups(text), public.list_volunteer_groups(text) from public, anon, authenticated;
grant execute on function alertaviva_volunteer_private.list_volunteer_groups(text), public.list_volunteer_groups(text) to anon, authenticated;
