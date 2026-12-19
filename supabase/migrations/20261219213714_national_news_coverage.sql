alter table public.published_news
  add column province text generated always as (
    case when strpos(canton, ' · ') > 0 then split_part(canton, ' · ', 2) else 'Manabí' end
  ) stored,
  add constraint published_news_province_check check (province in (
    'Azuay', 'Bolívar', 'Cañar', 'Carchi', 'Chimborazo', 'Cotopaxi', 'El Oro', 'Esmeraldas',
    'Galápagos', 'Guayas', 'Imbabura', 'Loja', 'Los Ríos', 'Manabí', 'Morona Santiago', 'Napo',
    'Orellana', 'Pastaza', 'Pichincha', 'Santa Elena', 'Santo Domingo de los Tsáchilas',
    'Sucumbíos', 'Tungurahua', 'Zamora Chinchipe'
  )),
  add constraint published_news_ecuador_location_check check (
    case
      when strpos(canton, ' · ') = 0 then latitude between -2.0 and 0.65 and longitude between -81.25 and -79.15
      when province = 'Galápagos' then latitude between -1.6 and 1.9 and longitude between -92.1 and -88.8
      else latitude between -5.1 and 1.7 and longitude between -81.3 and -75.0
    end
  ),
  drop constraint published_news_latitude_check,
  drop constraint published_news_longitude_check;
