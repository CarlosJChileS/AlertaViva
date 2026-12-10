-- The activity row has the report's scope and stays readable after rejection.
alter policy confirmations_read_own on public.report_confirmations
using (
  user_id = (select auth.uid()) and exists (
    select 1 from public.report_activity activity
    where activity.report_id = report_confirmations.report_id and not activity.removed
  )
);
