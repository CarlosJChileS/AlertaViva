create function alertaviva_private.approximate_coordinates()
returns trigger language plpgsql set search_path = '' as $$
begin
  if not (new.latitude between -90 and 90 and new.longitude between -180 and 180) then
    raise exception 'Coordenadas fuera de rango' using errcode = '23514';
  end if;
  new.latitude := round(new.latitude, 2);
  new.longitude := round(new.longitude, 2);
  return new;
end;
$$;
revoke all on function alertaviva_private.approximate_coordinates() from public, anon, authenticated;

create trigger approximate_report_coordinates before insert or update of latitude, longitude on public.citizen_reports
for each row execute function alertaviva_private.approximate_coordinates();

create trigger approximate_aid_coordinates before insert or update of latitude, longitude on public.humanitarian_requests
for each row execute function alertaviva_private.approximate_coordinates();
