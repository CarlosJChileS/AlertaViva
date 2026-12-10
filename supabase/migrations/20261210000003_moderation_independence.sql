create or replace function alertaviva_private.moderate_report(p_report_id uuid, p_status text)
returns public.citizen_reports language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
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
  where id = p_report_id and user_id <> actor returning * into changed_report;

  if not found then
    if exists (select 1 from public.citizen_reports where id = p_report_id and user_id = actor) then
      raise exception 'Otro moderador debe revisar los reportes propios' using errcode = '42501';
    end if;
    raise exception 'Reporte no encontrado' using errcode = 'P0002';
  end if;
  return changed_report;
end;
$$;
