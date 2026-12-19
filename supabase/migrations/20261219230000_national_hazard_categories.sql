alter table public.citizen_reports drop constraint citizen_reports_category_check;
alter table public.citizen_reports add constraint citizen_reports_category_check check (category in (
  'flood', 'flooded_street', 'river_overflow', 'blocked_road', 'affected_home',
  'landslide', 'service_interruption', 'affected_animals', 'donation_center', 'community_shelter', 'aid_service',
  'earthquake_damage', 'volcanic_ash', 'wildfire', 'coastal_event', 'storm_damage', 'drought_impact'
));

alter table public.published_news drop constraint published_news_category_check;
alter table public.published_news add constraint published_news_category_check check (category in (
  'rain', 'bridge', 'road', 'flood', 'overflow', 'landslide', 'river', 'watch', 'aidGap', 'service',
  'coast', 'earthquake', 'volcanic', 'wildfire', 'tsunami', 'storm', 'drought', 'other'
));
