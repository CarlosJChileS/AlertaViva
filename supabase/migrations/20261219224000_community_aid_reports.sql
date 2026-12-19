alter table public.citizen_reports drop constraint citizen_reports_category_check;
alter table public.citizen_reports add constraint citizen_reports_category_check check (category in (
  'flood', 'flooded_street', 'river_overflow', 'blocked_road', 'affected_home',
  'landslide', 'service_interruption', 'affected_animals', 'donation_center', 'community_shelter', 'aid_service'
));
alter policy reports_public_read on public.citizen_reports using (
  not is_demo and status <> 'rejected'
  and (category not in ('donation_center', 'community_shelter', 'aid_service') or status = 'verified')
);
alter policy reports_scoped_read on public.citizen_reports using (
  is_demo = (select alertaviva_private.is_demo_user()) and (
    user_id = (select auth.uid()) or (select alertaviva_private.is_moderator())
    or (status <> 'rejected' and (category not in ('donation_center', 'community_shelter', 'aid_service') or status = 'verified'))
  )
);
