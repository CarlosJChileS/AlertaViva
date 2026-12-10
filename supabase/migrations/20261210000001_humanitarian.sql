create table public.humanitarian_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (category in ('water', 'food', 'clothing', 'hygiene', 'shelter', 'transport', 'animal_aid')),
  description text not null check (char_length(btrim(description)) between 10 and 1000),
  quantity numeric(9,2) not null check (quantity > 0 and quantity <= 1000000),
  unit text not null check (char_length(btrim(unit)) between 1 and 40),
  country_code text not null default 'EC' check (country_code ~ '^[A-Z]{2}$'),
  region text check (char_length(btrim(region)) between 1 and 100),
  city text check (char_length(btrim(city)) between 1 and 100),
  latitude numeric(6,3) not null check (latitude between -90 and 90),
  longitude numeric(6,3) not null check (longitude between -180 and 180),
  status text not null default 'open' check (status in ('open', 'fulfilled', 'cancelled')),
  committed_quantity numeric(9,2) not null default 0 check (committed_quantity between 0 and quantity),
  delivered_quantity numeric(9,2) not null default 0 check (delivered_quantity between 0 and committed_quantity),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.humanitarian_offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.humanitarian_requests(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  quantity numeric(9,2) not null check (quantity > 0 and quantity <= 1000000),
  delivered_quantity numeric(9,2) not null default 0 check (delivered_quantity between 0 and quantity),
  created_at timestamptz not null default now(),
  unique (request_id, user_id)
);

create index humanitarian_requests_user_idx on public.humanitarian_requests(user_id);
create index humanitarian_requests_recent_idx on public.humanitarian_requests(created_at desc);
create index humanitarian_offers_user_idx on public.humanitarian_offers(user_id);

alter table public.humanitarian_requests enable row level security;
alter table public.humanitarian_offers enable row level security;

revoke all on public.humanitarian_requests, public.humanitarian_offers from anon, authenticated;
grant select on public.humanitarian_requests to anon, authenticated;
grant select on public.humanitarian_offers to authenticated;
grant insert (category, description, quantity, unit, country_code, region, city, latitude, longitude)
  on public.humanitarian_requests to authenticated;

create policy humanitarian_requests_read on public.humanitarian_requests for select to anon, authenticated using (true);
create policy humanitarian_requests_create on public.humanitarian_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'open' and committed_quantity = 0 and delivered_quantity = 0);
create policy humanitarian_offers_read on public.humanitarian_offers for select to authenticated
  using (
    user_id = (select auth.uid()) or (select alertaviva_private.is_moderator()) or exists (
      select 1 from public.humanitarian_requests r where r.id = request_id and r.user_id = (select auth.uid())
    )
  );

create function alertaviva_private.offer_resources(p_request_id uuid, p_quantity numeric)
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

  -- Lock the parent first so concurrent offers cannot overcommit the request.
  update public.humanitarian_requests
  set committed_quantity = committed_quantity + p_quantity, updated_at = clock_timestamp()
  where id = p_request_id and user_id <> actor and status = 'open'
    and p_quantity <= quantity - committed_quantity;
  if not found then
    raise exception 'La solicitud no admite esta cantidad' using errcode = '22023';
  end if;

  insert into public.humanitarian_offers (request_id, user_id, quantity)
  values (p_request_id, actor, p_quantity) returning * into created_offer;
  return created_offer;
end;
$$;

create function alertaviva_private.record_delivery(p_offer_id uuid, p_quantity numeric)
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
  where r.id = target_request_id and r.status = 'open'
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

-- When a donor account is removed, their outstanding commitment is available
-- again. Quantities already delivered remain credited to the request.
create function alertaviva_private.release_humanitarian_commitment()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.humanitarian_requests
  set committed_quantity = committed_quantity - (old.quantity - old.delivered_quantity),
      updated_at = clock_timestamp()
  where id = old.request_id and old.quantity > old.delivered_quantity;
  return old;
end;
$$;
revoke all on function alertaviva_private.release_humanitarian_commitment() from public, anon, authenticated;
create trigger release_humanitarian_commitment after delete on public.humanitarian_offers
for each row execute function alertaviva_private.release_humanitarian_commitment();

create function public.offer_resources(p_request_id uuid, p_quantity numeric)
returns public.humanitarian_offers language sql set search_path = '' as $$
  select alertaviva_private.offer_resources(p_request_id, p_quantity);
$$;
create function public.record_delivery(p_offer_id uuid, p_quantity numeric)
returns public.humanitarian_offers language sql set search_path = '' as $$
  select alertaviva_private.record_delivery(p_offer_id, p_quantity);
$$;

revoke all on function alertaviva_private.offer_resources(uuid, numeric),
  alertaviva_private.record_delivery(uuid, numeric), public.offer_resources(uuid, numeric),
  public.record_delivery(uuid, numeric) from public, anon, authenticated;
grant execute on function alertaviva_private.offer_resources(uuid, numeric),
  alertaviva_private.record_delivery(uuid, numeric), public.offer_resources(uuid, numeric),
  public.record_delivery(uuid, numeric) to authenticated;

alter publication supabase_realtime add table public.humanitarian_requests;
