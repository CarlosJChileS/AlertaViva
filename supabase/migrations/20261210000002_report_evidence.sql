insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-evidence', 'report-evidence', false, 2097152, array['image/jpeg']);

create table public.report_images (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null unique references public.citizen_reports(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  object_path text not null unique,
  created_at timestamptz not null default now()
);

create index report_images_user_idx on public.report_images(user_id);
alter table public.report_images enable row level security;
revoke all on public.report_images from anon, authenticated;
grant select on public.report_images to authenticated;
grant insert (report_id, object_path) on public.report_images to authenticated;

create policy report_images_read on public.report_images for select to authenticated
  using (user_id = (select auth.uid()) or (select alertaviva_private.is_moderator()));
create policy report_images_register on public.report_images for insert to authenticated
  with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.citizen_reports r where r.id = report_id
        and r.user_id = (select auth.uid()) and r.status <> 'rejected'
    ) and exists (
      select 1 from storage.objects o where o.bucket_id = 'report-evidence' and o.name = object_path
        and split_part(o.name, '/', 1) = (select auth.uid())::text
        and split_part(o.name, '/', 2) = report_id::text
    )
  );

create policy report_evidence_upload on storage.objects for insert to authenticated
  with check (
    bucket_id = 'report-evidence'
    and name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'
    and split_part(name, '/', 1) = (select auth.uid())::text
    and exists (
      select 1 from public.citizen_reports r where r.id::text = split_part(name, '/', 2)
        and r.user_id = (select auth.uid()) and r.status <> 'rejected'
        and not exists (select 1 from public.report_images i where i.report_id = r.id)
    )
  );

create policy report_evidence_read on storage.objects for select to authenticated
  using (
    bucket_id = 'report-evidence' and (
      split_part(name, '/', 1) = (select auth.uid())::text or (select alertaviva_private.is_moderator())
    )
  );

create policy report_evidence_discard_unregistered on storage.objects for delete to authenticated
  using (
    bucket_id = 'report-evidence' and split_part(name, '/', 1) = (select auth.uid())::text
    and not exists (select 1 from public.report_images i where i.object_path = name)
  );
