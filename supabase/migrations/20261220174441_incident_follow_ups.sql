create table public.incident_follow_ups (
  news_id text not null check (char_length(news_id) between 1 and 1050),
  observed_on date not null,
  status text not null check (status in ('responding', 'partial', 'resolved')),
  action text not null check (char_length(btrim(action)) between 1 and 1000),
  pending text not null check (char_length(btrim(pending)) between 1 and 1000),
  source_label text not null check (char_length(btrim(source_label)) between 1 and 160),
  source_url text not null check (char_length(source_url) <= 1024 and source_url ~ '^https://[^/@[:space:]]+([/?#][^[:space:]]*)?$'),
  primary key (news_id, observed_on)
);

alter table public.incident_follow_ups enable row level security;
revoke all on public.incident_follow_ups from public, anon, authenticated, service_role;
grant select on public.incident_follow_ups to anon, authenticated;
grant insert, update on public.incident_follow_ups to authenticated;

create policy incident_follow_ups_read on public.incident_follow_ups
  for select to anon, authenticated using (true);
create policy incident_follow_ups_insert on public.incident_follow_ups
  for insert to authenticated
  with check ((select alertaviva_private.is_moderator()) and not (select alertaviva_private.is_demo_user()));
create policy incident_follow_ups_update on public.incident_follow_ups
  for update to authenticated
  using ((select alertaviva_private.is_moderator()) and not (select alertaviva_private.is_demo_user()))
  with check ((select alertaviva_private.is_moderator()) and not (select alertaviva_private.is_demo_user()));
