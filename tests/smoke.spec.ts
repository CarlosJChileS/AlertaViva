import { expect, test, type Page } from '@playwright/test'

async function openMapRecord(page: Page, title: RegExp) {
  const map = page.locator('.leaflet-container')
  const marker = map.getByTitle(title)
  const groups = map.locator('.news-marker--group')
  await expect(marker.or(groups.first()).first()).toBeAttached()
  if (await marker.count()) {
    await marker.click()
    return
  }
  const popup = map.locator('.leaflet-popup, .map-record-sheet[open]')
  for (const group of await groups.all()) {
    await group.click()
    const record = popup.locator('summary').filter({ hasText: title })
    if (await record.count()) {
      await record.click()
      return
    }
    await popup.getByRole('button', { name: /Close popup|Cerrar fichas/ }).click()
  }
  throw new Error(`No se encontró la ficha ${title}`)
}

test('theme defaults to the system and remembers a manual selection', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-theme', 'dark')
  const menu = page.getByLabel('Tema de la aplicación')
  await menu.click()
  await page.getByRole('button', { name: 'Claro' }).click()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await menu.click()
  await page.getByRole('button', { name: 'Sistema' }).click()
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).toHaveAttribute('data-theme', 'light')
})

test('Ayuda Manta refreshes without a reload and keeps its reports attributed', async ({ page }) => {
  await page.clock.install()
  let reads = 0
  await page.route('**/api/ayuda-manta', route => route.fulfill({ json: {
    checkedAt: Date.now(), limited: false, sectors: Array.from({ length: ++reads }, (_, index) => ({
      id: String(index), latitude: -0.98 + index * .01, longitude: -80.70, reportedAt: new Date().toISOString(), needs: ['Agua'], received: [],
    })),
  } }))
  await page.goto('/mapa?capa=sectores-manta')
  await expect(page.getByText('12 sectores en esta vista.')).toBeVisible()
  await expect(page.getByText(/Última consulta a Ayuda Manta/)).toBeVisible()
  await page.clock.fastForward(60 * 60_000)
  await expect(page.getByText('13 sectores en esta vista.')).toBeVisible()
  await page.getByRole('button', { name: 'Ver todo', exact: true }).click()
  await expect(page).not.toHaveURL(/capa=sectores-manta/)
  await expect(page.getByRole('button', { name: 'Afectaciones', exact: true })).toBeVisible()
})

test('authority bulletins link to the institution and report partial availability', async ({ page }) => {
  await page.route('**/api/authority-bulletins', route => route.fulfill({ json: {
    checkedAt: Date.now(), unavailable: ['INOCAR'],
    items: [
      { source: 'MSP', title: 'Brigadas de atención sanitaria', url: 'https://www.salud.gob.ec/brigadas/', publishedAt: '2026-12-20T13:00:00Z' },
      { source: 'ARCSA', title: 'Alerta de productos', url: 'https://www.controlsanitario.gob.ec/notialertas/', publishedAt: null },
    ],
  } }))
  await page.goto('/mapa')
  await page.getByText('Comunicados del MSP y otras autoridades', { exact: true }).click()
  const section = page.getByRole('region', { name: 'Boletines de autoridades' })
  await section.getByRole('combobox', { name: 'Autoridad' }).selectOption('MSP')
  await expect(section.getByRole('link', { name: 'Brigadas de atención sanitaria' })).toHaveAttribute('href', 'https://www.salud.gob.ec/brigadas/')
  await expect(section.getByText('Sin respuesta en la última consulta: INOCAR.')).toBeVisible()
  await expect(section.getByRole('link', { name: 'Alerta de productos' })).toHaveCount(0)
})

test('official markers follow provincial coverage and refresh with source dates', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-22T15:00:00Z') })
  let reads = 0
  await page.route('**/api/authority-bulletins', route => route.fulfill({ json: {
    checkedAt: Date.now(), unavailable: [],
    items: [
      { source: 'MSP', title: 'Brigadas de prueba en Napo', url: 'https://www.salud.gob.ec/brigadas-napo/',
        publishedAt: '2026-12-21T16:00:00Z', provinces: ['Napo'] },
      { source: 'MIT', title: 'Advertencia de prueba en Orellana', url: 'https://www.mit.gob.ec/aviso-orellana/',
        publishedAt: '2026-12-21T16:00:00Z', provinces: ['Orellana'], startsOn: '2026-12-21', endsOn: '2026-12-25' },
      { source: 'MIT', title: 'Boletín anterior de prueba', url: 'https://www.mit.gob.ec/boletin-anterior/',
        publishedAt: '2026-12-19T16:00:00Z', provinces: ['Napo'], startsOn: '2026-12-19', endsOn: '2026-12-20' },
      ...(++reads > 1 ? [{
        source: 'MSP', title: 'Nueva brigada de prueba en Napo', url: 'https://www.salud.gob.ec/brigada-nueva/',
        publishedAt: '2026-12-22T15:30:00Z', provinces: ['Napo'], startsOn: '2026-12-24', endsOn: '2026-12-25',
      }] : []),
    ],
  } }))
  await page.goto('/mapa?provincia=Napo')
  await openMapRecord(page, /Brigadas de prueba en Napo/)
  const records = page.locator('.leaflet-popup, .map-record-sheet[open]')
  await expect(records.getByText('Vigencia no informada')).toBeVisible()
  await expect(records.locator('time')).toHaveAttribute('datetime', '2026-12-21T16:00:00Z')
  await expect(records.getByRole('link', { name: 'Ver publicación oficial de MSP' })).toHaveAttribute('href', 'https://www.salud.gob.ec/brigadas-napo/')
  await expect(page.getByTitle(/Boletín anterior de prueba|Advertencia de prueba en Orellana/)).toHaveCount(0)
  await records.getByRole('button', { name: /Close popup|Cerrar fichas/ }).click()
  await page.clock.fastForward(60 * 60_000)
  await openMapRecord(page, /Nueva brigada de prueba en Napo/)
  await expect(records.getByText('Programado', { exact: true }).last()).toBeVisible()
  await records.getByRole('button', { name: /Close popup|Cerrar fichas/ }).click()
  await page.getByRole('search', { name: 'Buscar en el mapa' }).getByRole('combobox').selectOption('Orellana')
  await openMapRecord(page, /Advertencia de prueba en Orellana/)
  await expect(records.getByText('Vigente según las fechas publicadas', { exact: true }).last()).toBeVisible()
  await expect(records.getByText(/Brigadas de prueba en Napo/)).toHaveCount(0)
})

test('the main news feed picks up new official bulletins without reloading', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T15:00:00Z') })
  let reads = 0
  await page.route('**/api/authority-bulletins', route => route.fulfill({ json: {
    checkedAt: Date.now(), unavailable: [], items: [{
      source: 'MSP', title: `Comunicado sanitario ${++reads}`, url: 'https://www.salud.gob.ec/comunicado-sanitario/',
      publishedAt: new Date().toISOString(), provinces: ['Manabí', 'Guayas'],
    }],
  } }))
  await page.goto('/noticias?provincia=Guayas')
  const feed = page.getByRole('region', { name: 'Publicaciones de Ecuador' })
  await expect(feed.getByRole('article', { name: 'Comunicado sanitario 1' })).toBeVisible()
  await page.clock.fastForward(60 * 60_000)
  const article = feed.getByRole('article', { name: 'Comunicado sanitario 2' })
  await expect(article).toBeVisible()
  await expect(article.getByRole('link', { name: 'Leer el comunicado de MSP' })).toBeVisible()
})

test('official reports can be searched by province and retain a source link', async ({ page }) => {
  await page.route('**/api/risk-reports', route => route.fulfill({ status: 502, json: {} }))
  await page.goto('/noticias')
  await page.getByRole('link', { name: 'Informes oficiales de Gestión de Riesgos' }).click()
  await expect(page.getByRole('heading', { name: 'Informes de Gestión de Riesgos' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Provincia, cantón o número de informe' }).fill('San Vicente')
  await expect(page.getByRole('link', { name: /^Abrir PDF:/ }).first()).toHaveAttribute('href', /^https:\/\/www\.gestionderiesgos\.gob\.ec\//)
  await expect(page.getByRole('link', { name: 'Abrir el archivo oficial 2016–2026' })).toBeVisible()
})

test('the official report directory refreshes automatically after one hour', async ({ page }) => {
  await page.clock.install()
  let reads = 0
  await page.route('**/api/risk-reports', route => {
    reads += 1
    return route.fulfill({ json: {
      consultedOn: '2026-12-20', consultedAt: Date.now(), partial: false, series: [],
      documents: [['lluvias', `SitRep de prueba ${reads}`, 'Manabí', 'https://www.gestionderiesgos.gob.ec/wp-content/uploads/2026/12/informe.pdf']],
    } })
  })
  await page.goto('/informes')
  await expect(page.getByRole('heading', { name: 'SitRep de prueba 1' })).toBeVisible()
  await page.clock.fastForward(60 * 60 * 1000)
  await expect(page.getByRole('heading', { name: 'SitRep de prueba 2' })).toBeVisible()
})

test('Manta sector map marks community needs and reported deliveries separately', async ({ page }) => {
  await page.route('**/api/ayuda-manta', route => route.fulfill({ status: 502, json: {} }))
  await page.goto('/ayuda')
  await page.getByRole('link', { name: 'Mapa de ayuda por sector en Manta' }).click()
  await expect(page.getByText('11 sectores en esta vista.')).toBeVisible()
  const marker = page.getByTitle(/4 de Noviembre · zona baja · necesidades reportadas/)
  await openMapRecord(page, /4 de Noviembre · zona baja · necesidades reportadas/)
  const detail = page.locator('.leaflet-popup, .map-record-sheet[open]')
  await expect(detail.getByText(/Noticias Manta el 20 de diciembre/)).toBeVisible()
  await expect(detail.getByText('Artículos de aseo personal, medicamentos y colchonetas para un hogar afectado', { exact: true })).toBeVisible()
  await expect(detail.getByText(/Maquinaria y volquetas para retirar lodo/)).toBeVisible()
  await expect(detail.getByRole('link', { name: /Ayuda Manta/ })).toHaveAttribute('href', 'https://ayuda-manta.vercel.app/')
  const closeSheet = detail.getByRole('button', { name: 'Cerrar fichas' })
  if (await closeSheet.isVisible()) await closeSheet.click()
  await page.getByRole('button', { name: 'Dónde llegó ayuda' }).click()
  await expect(page.getByText('5 sectores en esta vista.')).toBeVisible()
  await expect(marker).toHaveCount(0)
  await openMapRecord(page, /Riveras del Río · calle 3 · ayuda reportada/)
  await expect(detail.getByText(/Riveras del Río · calle 3 · ayuda reportada/).last()).toBeVisible()
  if (await closeSheet.isVisible()) await closeSheet.click()
  await page.getByRole('button', { name: 'Dónde falta ayuda' }).click()
  await expect(page.getByText('10 sectores en esta vista.')).toBeVisible()
  await openMapRecord(page, /Tarqui · calle 114 · necesidades reportadas/)
  await expect(detail.getByText('Colchones', { exact: true }).first()).toBeVisible()
})

test('the volunteer directory filters community groups and links to local aid', async ({ page }) => {
  await page.route('**/rest/v1/rpc/list_volunteer_groups', async route => {
    const { p_province: province } = route.request().postDataJSON()
    await route.fulfill({ json: province === 'Manabí' ? [{
      id: 'test-group', name: 'Brigada de acopio', province: 'Manabí', canton: 'Manta', category: 'collection',
      activity: 'Clasificar los insumos en el centro de acopio.', schedule: null,
      capacity: 5, member_count: 3, is_open: true, is_owner: false, joined: false,
    }] : [] })
  })
  await page.goto('/ayuda?zona=Manab%C3%AD')
  await page.getByRole('link', { name: 'Grupos de voluntariado', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Grupos de voluntariado' })).toBeVisible()
  await expect(page.getByText('2 cupos disponibles')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver acopios de la zona' })).toHaveAttribute('href', /zona=Manab%C3%AD/)
  await expect(page.getByRole('link', { name: /Inicia sesión para crear/ })).toHaveAttribute('href', '/perfil')
  await page.getByRole('combobox', { name: 'Provincia', exact: true }).selectOption('Galápagos')
  await expect(page.getByText('Sin grupos para esta búsqueda.')).toBeVisible()
})

test('aid uses the shared location to rank centers and requests without limiting provinces', async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: -0.60136, longitude: -80.4074 })
  await page.route('**/rest/v1/humanitarian_requests?**', route => route.fulfill({ json: [
    { id: 'request-loja', category: 'food', description: 'Alimentos en Loja', city: 'Loja', region: 'Loja',
      latitude: -4, longitude: -79.2, status: 'open', quantity: 10, unit: 'cajas', committed_quantity: 0, delivered_quantity: 0 },
    { id: 'request-san-vicente', category: 'water', description: 'Agua en San Vicente', city: 'San Vicente', region: 'Manabí',
      latitude: -0.60136, longitude: -80.4074, status: 'open', quantity: 20, unit: 'litros', committed_quantity: 0, delivered_quantity: 0 },
  ] }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Usar mi ubicación', exact: true }).click()
  await expect(page.getByTitle('Tu ubicación aproximada')).toBeVisible()
  await page.getByRole('navigation', { name: 'Encontrar ayuda' }).getByRole('link', { name: /Dónde donar/ }).click()
  const centers = page.locator('#puntos-de-ayuda > ul > li')
  await expect(centers.first()).toContainText('Los Perales')
  await expect(centers.first()).toContainText('A menos de 100 m en línea recta')
  const requests = page.locator('.report-card')
  await expect(requests.first()).toContainText('Agua en San Vicente')
  await page.getByLabel('Ordenar ayuda por distancia').selectOption('farthest')
  await expect(requests.first()).toContainText('Alimentos en Loja')
  await expect(centers.first()).not.toContainText('Los Perales')
  await page.getByRole('button', { name: 'Quitar mi ubicación' }).click()
  await expect(centers.first()).toContainText('Los Perales')
  await expect(centers.first()).not.toContainText('en línea recta')
})

test('province entry links connect national sections and show dated shelter references', async ({ page }) => {
  await page.goto('/')
  const selector = page.getByRole('region', { name: 'Consulta por provincia' })
  await expect(selector.getByRole('option')).toHaveCount(25)
  await selector.getByLabel('Elige una provincia de Ecuador').selectOption('Galápagos')
  await expect(selector.getByRole('link', { name: 'Vías', exact: true })).toHaveAttribute('href', '/vias?provincia=Gal%C3%A1pagos')
  await expect(selector.getByRole('link', { name: 'Noticias', exact: true })).toHaveAttribute('href', '/noticias?provincia=Gal%C3%A1pagos')
  await expect(selector.getByRole('link', { name: 'Reportar', exact: true })).toHaveAttribute('href', '/reportar?provincia=Gal%C3%A1pagos')
  await selector.getByRole('link', { name: 'Refugios', exact: true }).click()
  await expect(page.getByText('Unidad Educativa Miguel Ángel Cazares', { exact: true })).toBeVisible()
  await expect(page.getByText('3 puntos encontrados', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Ver referencia provincial' }).first().click()
  await page.getByTitle('Galápagos · 3 alojamientos documentados').click()
  await expect(page.locator('.leaflet-popup, .map-record-sheet[open]').getByText(/Confirma la apertura y el cupo/)).toBeVisible()
})

test('roads map shows located incidents and provincial notices with sources', async ({ page }) => {
  await page.goto('/mapa?capa=vias&provincia=Bol%C3%ADvar')
  await expect(page.getByRole('button', { name: 'Vías y puentes' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByTitle('Bolívar · 4 avisos viales por ubicar').click()
  const popup = page.locator('.leaflet-popup, .map-record-sheet[open]')
  await expect(popup.getByText('Guaranda es una referencia geográfica', { exact: false })).toBeVisible()
  await popup.getByText('Balsapamba – Chimbo por El Torneado', { exact: false }).click()
  await expect(popup.getByText(/E491 Chimbo/)).toBeVisible()
  await page.goto('/mapa?capa=vias&provincia=Santa+Elena&incidente=montanita-e15-cierre-2026-12-18')
  await page.getByTitle(/Cierre reportado de la E15 en Montañita/).click()
  await expect(popup.getByText(/creciente del río Chicharrón/)).toBeVisible()
})

test('overlapping icons open their individual records without more zoom', async ({ page }) => {
  await page.goto('/mapa?provincia=Manab%C3%AD&canton=Manta')
  const group = page.locator('.news-marker--group[title*="Refugios"]').first()
  await expect(group).toBeVisible()
  await group.click()
  const popup = page.locator('.leaflet-popup, .map-record-sheet[open]')
  await expect(popup.getByText(/avisos en esta zona/)).toBeVisible()
  await expect(popup.locator('details summary').filter({ hasText: 'Punto de ayuda:' }).first()).toBeVisible()
  const report = popup.locator('details summary').first()
  await report.click()
  await expect(popup.locator('details[open]').first()).toBeVisible()
  await expect(popup.getByRole('button', { name: 'Acercar al grupo' })).toHaveCount(0)
  if (await page.evaluate(() => matchMedia('(max-width: 760px)').matches)) {
    const sheet = page.getByRole('dialog', { name: /avisos en esta zona/ })
    await expect(sheet).toBeVisible()
    await expect(sheet.locator('summary time').first()).toBeVisible()
    const box = (await sheet.boundingBox())!
    expect(Math.abs(box.y + box.height - page.viewportSize()!.height)).toBeLessThan(2)
    await sheet.getByRole('button', { name: 'Cerrar fichas' }).click()
    await expect(sheet).toHaveCount(0)
  }
})

test('road guidance distinguishes dated findings and links to the mapped incident', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Estado de las vías/ }).click()
  await expect(page.getByRole('heading', { name: 'Estado de las vías' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Consultar vías en ECU 911' }))
    .toHaveAttribute('href', 'https://www.ecu911.gob.ec/consulta-de-vias/')
  const national = page.getByRole('region', { name: 'Buscar novedades viales en Ecuador' })
  await expect(national.getByLabel('Provincia').locator('option')).toHaveCount(25)
  await national.getByLabel('Provincia').selectOption('Bolívar')
  await national.getByLabel('Estado reportado').selectOption('closed')
  await expect(national.getByRole('listitem')).toHaveCount(3)
  await national.getByLabel('Tramo, sector o carretera').fill('santa lucia')
  await expect(national.getByRole('listitem')).toHaveCount(1)
  await expect(national.getByText('E491 Chimbo – Guaranda por El Tejar', { exact: false })).toBeVisible()
  await national.getByLabel('Provincia').selectOption('Galápagos')
  await expect(national.getByRole('status')).toContainText('Sin reportes')
  const manta = page.getByRole('region', { name: 'Nueve avisos viales de Manta' })
  await expect(manta.getByRole('listitem')).toHaveCount(9)
  await expect(manta.getByText('Aviso sin corroboración independiente')).toHaveCount(5)
  await manta.getByRole('listitem').filter({ hasText: 'Vía Barbasquillo' }).getByRole('link', { name: 'Ver en el mapa' }).click()
  await expect(page).toHaveURL(/incidente=manta-barbasquillo-socavon-2026-12-18/)
  await expect(page.getByRole('heading', { name: 'Mapa de alertas' })).toBeVisible()
  await page.goto('/prevencion')
  await expect(page.getByRole('heading', { name: 'Prevención y emergencias en Ecuador' })).toBeVisible()
  await expect(page.getByRole('link', { name: /llamar al 911/ })).toHaveAttribute('href', 'tel:911')
})

test('public landing page loads and exposes core navigation', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await expect(page.locator('body')).not.toBeEmpty()
  await expect(page.getByText(/AlertaViva/i).first()).toBeVisible()
  expect(pageErrors).toEqual([])
})

test('national map highlights Manabí and opens provincial incident detail', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('El contorno marca el límite de Manabí.', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Ver Ecuador por provincias' }).click()
  const overview = page.getByRole('region', { name: 'Impacto de las lluvias por provincia' })
  await expect(overview.getByRole('button', { name: /Manabí.*64.936/ })).toBeVisible()
  await expect(page.locator('.province-impact-boundary')).toHaveCount(24)
  await expect(page.locator('.news-marker').first()).toBeVisible()
  await expect(page.locator('.aid-map-marker, .news-marker--group[title*="Refugios"]').first()).toBeVisible()
  await expect(page.locator('.road-reference-marker, .news-marker--group[title*="Vías"]').first()).toBeVisible()
  const impactColors = page.getByRole('checkbox', { name: 'Colorear provincias por impacto de lluvias' })
  await expect(impactColors).not.toBeChecked()
  await impactColors.check()
  await expect(page.getByRole('list', { name: 'Escala de personas impactadas' })).toBeAttached()
  await overview.getByRole('button', { name: /Manabí.*64.936/ }).click()
  await expect(page.getByRole('region', { name: 'Manabí', exact: true }).getByText(/64.936 personas impactadas/)).toBeVisible()
  await expect(page.locator('.news-marker').first()).toBeVisible()
})

test('switching provinces restores local markers and road references', async ({ page }) => {
  await page.route('**/api/authority-bulletins', route => route.fulfill({ json: { checkedAt: Date.now(), unavailable: [], items: [] } }))
  await page.goto('/mapa?provincia=Manab%C3%AD')
  const map = page.locator('.leaflet-container')
  await expect(map.locator('.aid-map-marker, .news-marker--group[title*="Refugios"]').first()).toBeAttached()
  await page.getByRole('searchbox', { name: 'Buscar en el mapa' }).fill('Rocafuerte')
  await page.getByRole('search', { name: 'Buscar en el mapa' }).getByRole('combobox').selectOption('Azuay')
  await expect(page.getByRole('searchbox', { name: 'Buscar en el mapa' })).toHaveValue('')
  await expect(map.getByTitle(/^Azuay · .*avisos viales por ubicar$/)).toBeVisible()
  await expect(map.getByTitle('Punto de ayuda: Casa de la Mujer')).toHaveCount(0)
  const topics = page.getByRole('group', { name: 'Filtrar avisos de esta zona' })
  await topics.getByRole('button', { name: 'Afectaciones', exact: true }).click()
  await expect(map.getByTitle(/^Azuay · .*avisos viales por ubicar$/)).toHaveCount(0)
  await page.getByRole('search', { name: 'Buscar en el mapa' }).getByRole('combobox').selectOption('El Oro')
  await expect(map.getByTitle(/^El Oro · .*avisos viales por ubicar$/)).toBeVisible()
  await expect(map.getByTitle(/^Azuay · .*avisos viales por ubicar$/)).toHaveCount(0)
})

test('official sources show census totals and link the official geoviewers', async ({ page }) => {
  await page.goto('/fuentes-oficiales?provincia=Manab%C3%AD#poblacion')
  const census = page.getByRole('region', { name: 'Población residente · Censo 2022' })
  await expect(census.getByRole('status')).toContainText('1.592.840')
  await census.getByLabel('Cantón de Manabí').selectOption('Manta')
  await expect(census.getByRole('status')).toContainText('271.145')
  await expect(page.getByRole('link', { name: 'Consultar Registro Social', exact: true })).toHaveAttribute('href', 'https://geovisor.registrosocial.gob.ec/')
  await expect(page.getByRole('link', { name: 'Consultar Prefectura de Manabí · Geovisor', exact: true })).toHaveAttribute('href', 'https://geovisor.manabi.gob.ec/')
})

test('home map shows news and help points without community reports', async ({ page }) => {
  await page.route('**/rest/v1/citizen_reports?**', route => route.fulfill({ json: [] }))
  await page.goto('/')
  const section = page.getByRole('region', { name: 'Incidentes recientes en el mapa' })
  await expect(section.locator('path.home-manabi-outline')).toBeVisible()
  await expect(section.locator('path.manabi-canton-boundary')).toHaveCount(22)
  await expect(section.locator('.news-marker__topics .lucide-construction').first()).toBeVisible()
  await expect(section.locator('.news-marker__topics .lucide-droplet').first()).toBeVisible()
  await expect(section.locator('.aid-map-marker, .news-marker--group[title*="Refugios"]').first()).toBeVisible()
  await expect(section.getByRole('link', { name: 'Ver fichas sin acercar' })).toHaveAttribute('href', '#home-city-points')
  await section.getByRole('button', { name: 'Ver todo' }).click()
  await expect(section.locator('.news-marker').first()).toBeVisible()
  await expect(section.locator('.news-marker--group').first()).toBeVisible()
  await expect(section.locator('.aid-map-marker, .news-marker--group[title*="Refugios"]').first()).toBeVisible()
  await expect(section.getByRole('link', { name: 'Ver todas las capas del mapa' })).toBeVisible()
  const heat = section.getByRole('checkbox', { name: 'Mapa de calor de reportes' })
  await expect(heat).not.toBeChecked()
  await heat.check()
  const canvas = section.locator('canvas.incident-heat-canvas')
  await expect(canvas).toBeVisible()
  await expect.poll(() => canvas.evaluate((layer: HTMLCanvasElement) => {
    const pixels = layer.getContext('2d')?.getImageData(0, 0, layer.width, layer.height).data
    return pixels?.some((value, index) => index % 4 === 3 && value > 0)
  })).toBe(true)
  await heat.uncheck()
  await expect(canvas).toHaveCount(0)
})

test('Manabí canton shapes zoom to transparent detail without scrolling the page', async ({ page }) => {
  await page.goto('/')
  const homeMap = page.getByRole('region', { name: 'Incidentes recientes en el mapa' })
  const mantaLabel = homeMap.getByTitle(/^Manta · \d+ avisos$/)
  const tiles = homeMap.locator('.leaflet-tile')
  const getZoom = () => tiles.evaluateAll(nodes => Math.max(...nodes.map(node =>
    Number(new URL((node as HTMLImageElement).src).pathname.split('/')[1]))))
  await expect(tiles.first()).toBeAttached()
  const initialZoom = await getZoom()
  await mantaLabel.scrollIntoViewIfNeeded()
  const mapTop = (await homeMap.locator('.leaflet-container').boundingBox())!.y
  await mantaLabel.click()
  await expect.poll(getZoom).toBeGreaterThan(initialZoom)
  await expect(homeMap.locator('.manabi-canton-boundary').first()).toHaveAttribute('fill-opacity', '0')
  await expect(homeMap.locator('.home-manabi-outline')).toHaveAttribute('fill-opacity', '0')
  await expect(homeMap.locator('.news-marker').first()).toBeVisible()
  await expect(homeMap.getByRole('link', { name: 'Ver fichas sin acercar' })).toHaveAttribute('href', '#canton-brief')
  expect(Math.abs((await homeMap.locator('.leaflet-container').boundingBox())!.y - mapTop)).toBeLessThan(5)
  const manta = page.getByRole('region', { name: 'Manta', exact: true })
  await expect(manta.getByText(/Censo 2022/)).toHaveCount(0)
  await expect(manta.locator('#canton-notices summary').getByText('Miraflores · inundación reportada')).toBeVisible()
  await expect(manta.locator('#canton-roads summary').getByText(/Piedra Larga/)).toBeVisible()
  await expect(manta.locator('#canton-shelters summary').getByText('Casa de la Mujer')).toBeVisible()
  await homeMap.getByLabel('Cantón de Manabí').selectOption('San Vicente')
  const sanVicente = page.getByRole('region', { name: 'San Vicente', exact: true })
  await expect(sanVicente.locator('#canton-shelters summary').getByText(/Mercado Municipal/)).toBeVisible()
  await expect(sanVicente.getByText('Miraflores · inundación reportada', { exact: true })).toHaveCount(0)

  await page.goto('/mapa?provincia=Manab%C3%AD&canton=Chone')
  await expect(page.locator('path.manabi-canton-boundary')).toHaveCount(22)
  await expect(page.locator('.manabi-canton-boundary').first()).toHaveAttribute('fill-opacity', '0')
  await expect(page.getByRole('link', { name: 'Ver fichas de Chone' })).toHaveAttribute('href', '#canton-brief')
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  const chone = page.getByRole('region', { name: 'Chone', exact: true })
  await expect(chone.locator('#canton-notices summary').getByText(/Boyacá/)).toBeVisible()
})

test('home map lets visitors see city details without zoom and filter types', async ({ page }) => {
  await page.route('**/rest/v1/citizen_reports?**', route => route.fulfill({ json: [] }))
  await page.goto('/')
  const section = page.getByRole('region', { name: 'Incidentes recientes en el mapa' })
  const topics = section.getByRole('group', { name: 'Qué mostrar en el mapa' })
  const city = section.getByLabel('Ver por ciudad o cantón')
  await city.selectOption('manabi/manta')
  await expect(section.getByRole('heading', { name: 'Puntos de Manta' })).toBeVisible()
  const miraflores = section.locator('#home-city-points summary').getByText('Miraflores · inundación reportada')
  await miraflores.click()
  await expect(section.locator('#home-city-points').getByRole('link', { name: /SitRep 155/ }).first()).toBeVisible()
  await expect(topics.getByRole('button', { name: 'Refugios', exact: true })).toHaveCount(0)
  await topics.getByRole('button', { name: 'Ayuda', exact: true }).click()
  await topics.getByRole('button', { name: 'Refugios', exact: true }).click()
  await expect(topics.getByRole('button', { name: 'Refugios', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(section.locator('.aid-map-marker, .news-marker--group[title*="Refugios"]').first()).toBeAttached()
  await expect(section.getByTitle(/Punto de ayuda:.*Stella Maris/)).toHaveCount(0)
  await topics.getByRole('button', { name: 'Acopios', exact: true }).click()
  await expect(section.locator('.aid-map-marker--donation, .news-marker--group[title*="Acopios"]').first()).toBeAttached()
  await expect(section.getByTitle(/Punto de ayuda:.*Centro Geriátrico/)).toHaveCount(0)
  await topics.getByRole('button', { name: 'Ver todo', exact: true }).click()
  await city.selectOption('manabi/chone')
  await expect(section.getByRole('heading', { name: 'Puntos de Chone' })).toBeVisible()
  await expect(section.getByTitle(/Punto de ayuda:.*Stella Maris/)).toHaveCount(0)
  await city.selectOption('guayas/guayaquil')
  await expect(section.locator('#home-city-points summary').getByText(/Guayaquil reportó acumulación/)).toBeVisible()
})

test('default map shows colored monitoring categories and dated sources', async ({ page }) => {
  await page.goto('/mapa')
  const legend = page.getByRole('group', { name: 'Colores del mapa' })
  await expect(legend.getByText('Ríos en aumento')).toBeVisible()
  await expect(legend.getByText('Necesidades o acceso difícil')).toBeVisible()
  const colors = await legend.locator('.map-color-swatch').evaluateAll(items => items.map(item => getComputedStyle(item).backgroundColor))
  expect(new Set(colors).size).toBe(colors.length)
  await expect(page.getByRole('checkbox', { name: 'Crecidas, sectores en seguimiento y acceso a ayuda' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: /Zonas susceptibles a inundaciones/ })).toBeChecked()
  await page.getByText(/Consultar seguimiento y solicitudes de ayuda/).click()
  await expect(page.locator('strong').filter({ hasText: /^Salinas pidió ayuda tras el aluvión$/ })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver fotos publicadas por El Comercio' })).toHaveAttribute('href', /elcomercio.com/)
})

test('news search finds coverage with source and photo links', async ({ page }) => {
  await page.goto('/noticias')
  await expect(page.getByRole('heading', { name: 'Noticias de Ecuador' })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('Salinas pidio ayuda')
  const card = page.getByRole('article', { name: 'Salinas pidió ayuda tras el aluvión' })
  await expect(card).toBeVisible()
  await expect(card.getByRole('link', { name: 'Ver fotos publicadas por El Comercio' })).toHaveAttribute('href', /elcomercio.com/)
  await expect(card.getByRole('link', { name: /Ver en el mapa/ })).toHaveAttribute('href', /incidente=salinas-solicita-ayuda-09-dic/)
})

test('PWA offers Noticias in mobile navigation and opens the cached news page offline', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller))
  const nav = page.getByRole('navigation', { name: 'Navegación móvil' })
  const news = nav.getByRole('link', { name: 'Noticias' })
  await expect(news).toBeVisible()
  await context.setOffline(true)
  await news.click()
  await expect(page.getByRole('heading', { name: 'Noticias de Ecuador' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Noticias de Ecuador' })).toBeVisible()
})

test('December flood coverage opens the affected area and flags the evacuated shelter', async ({ page }) => {
  await page.goto('/noticias')
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('Nuevo aluvión y evacuaciones')
  const article = page.getByRole('article', { name: 'Nuevo aluvión y evacuaciones en San Vicente' })
  await article.getByRole('link', { name: /Ver en el mapa/ }).click()
  await expect(page).toHaveURL(/\/mapa\?incidente=san-vicente-aluvion-2026-12-18$/)
  await openMapRecord(page, /Nuevo aluvión y evacuaciones en San Vicente/)
  await expect(page.locator('.leaflet-popup strong, .map-record-sheet[open] strong').filter({ hasText: /Nuevo aluvión y evacuaciones en San Vicente/ })).toBeVisible()

  await page.goto('/mapa?ayuda=san-vicente-market')
  const popup = page.locator('.leaflet-popup-content, .map-record-sheet[open]')
  await expect(popup.getByText('Cierre documentado · reapertura sin confirmar')).toBeVisible()

  await page.goto('/ayuda')
  await page.getByLabel('Tipo de punto').selectOption('shelter')
  await page.getByRole('searchbox', { name: 'Buscar por insumo o lugar' }).fill('Réplica Manta')
  await page.getByRole('link', { name: 'Ver en el mapa: Unidad Educativa Réplica Manta' }).click()
  await expect(popup.getByText('Unidad Educativa Réplica Manta', { exact: true })).toBeVisible()
})

test('approved roads and floods refresh in Noticias and link to their map incidents', async ({ page }) => {
  await page.clock.install()
  let approved = false
  const incidents = [
    { title: 'Aviso editorial de cierre vial', category: 'road', source: 'quito-informa', canton: 'Quito',
      province: 'Pichincha', latitude: -0.212, longitude: -78.49, canonical_url: 'https://www.quitoinforma.gob.ec/prueba-vial' },
    { title: 'Aviso editorial de inundación', category: 'flood', source: 'el-mercurio', canton: 'Cuenca',
      province: 'Azuay', latitude: -2.90, longitude: -79.00, canonical_url: 'https://elmercurio.com.ec/prueba-inundacion' },
  ]
  await page.route('**/rest/v1/published_news?**', route => route.fulfill({ json: approved ? incidents.map(item => ({
    ...item, published_at: '2026-12-30T12:00:00Z', summary: 'Información aprobada para verificar el recorrido de la interfaz.',
  })) : [] }))
  const initial = page.waitForResponse('**/rest/v1/published_news?**')
  await page.goto('/noticias')
  await initial
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('Aviso editorial')
  await expect(page.getByRole('article', { name: /Aviso editorial/ })).toHaveCount(0)
  approved = true
  await page.clock.fastForward(60 * 60_000)
  await expect(page.getByRole('article', { name: /Aviso editorial/ })).toHaveCount(2)
  for (const { title } of incidents) {
    const article = page.getByRole('article', { name: title })
    await expect(article.getByText(/Verificada por AlertaViva/)).toBeVisible()
    await article.getByRole('link', { name: /Ver en el mapa/ }).click()
    await expect(page).toHaveURL(/\/mapa\?incidente=publicada-/)
    await openMapRecord(page, new RegExp(title))
    await expect(page.locator('.leaflet-popup strong, .map-record-sheet[open] strong').filter({ hasText: new RegExp(`^${title}$`) })).toBeVisible()
    await page.goBack()
  }
})

test('news separates a reported overflow from river-level monitoring at the same location', async ({ page }) => {
  await page.goto('/noticias')
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('Ayampe')
  const category = page.getByLabel('Filtrar por tema')
  await category.selectOption('overflow')
  await expect(page.getByRole('heading', { name: 'Desbordamiento del río Ayampe reportado el 8 de diciembre' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Río Ayampe: tendencia de aumento reportada' })).toHaveCount(0)
  await category.selectOption('river')
  await expect(page.getByRole('heading', { name: 'Río Ayampe: tendencia de aumento reportada' })).toBeVisible()
})

test('national news and map can be filtered by province outside Manabí', async ({ page }) => {
  await page.goto('/noticias')
  await expect(page.getByLabel('Provincia de la noticia').locator('option')).toHaveCount(25)
  await page.getByLabel('Provincia de la noticia').selectOption('Esmeraldas')
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('atacames desbordamientos')
  const article = page.getByRole('article', { name: 'Desbordamientos e inundaciones en Atacames' })
  await expect(article).toBeVisible()
  await article.getByRole('link', { name: /Ver en el mapa/ }).click()
  await expect(page.getByTitle(/Desbordamientos e inundaciones en Atacames/)).toBeVisible()
  await page.getByRole('combobox', { name: 'Provincia', exact: true }).selectOption('Guayas')
  await page.getByRole('searchbox', { name: 'Buscar en el mapa' }).fill('Laurel Daule')
  const result = page.getByRole('link', { name: 'Vías anegadas en El Laurel, Daule' })
  await result.click()
  await expect(page.getByTitle(/Vías anegadas en El Laurel/)).toBeVisible()
  await expect(page.getByTitle(/Desbordamientos e inundaciones en Atacames/)).toHaveCount(0)
})

test('both maps use the same three report-density labels', async ({ page }) => {
  await page.goto('/')
  const legend = page.getByRole('list', { name: 'Concentración de reportes' })
  await expect(legend.getByRole('listitem')).toHaveText(['Pocos reportes', 'Concentración media', 'Muchos reportes'])
  await expect(page.locator('.incident-heat-canvas')).toHaveCount(1)
  await page.goto('/mapa')
  await page.getByRole('checkbox', { name: 'Mapa de calor de reportes' }).check()
  await expect(legend.getByRole('listitem')).toHaveText(['Pocos reportes', 'Concentración media', 'Muchos reportes'])
  await expect(page.locator('.incident-heat-canvas')).toHaveCount(1)
})

test('public weather refreshes after one hour and keeps a dated snapshot offline', async ({ page, context }) => {
  let calls = 0
  await page.clock.install()
  await page.route('https://api.open-meteo.com/v1/forecast?**', async route => {
    calls += 1
    await route.fulfill({ json: {
      current: { time: '2026-12-19T15:00', temperature_2m: calls === 1 ? 22 : 23, precipitation: 4 },
      daily: { time: ['2026-12-19'], temperature_2m_min: [18], temperature_2m_max: [26],
        precipitation_sum: [7], precipitation_probability_max: [90] },
    } })
  })
  await page.goto('/')
  const weather = page.getByRole('region', { name: 'Pronóstico meteorológico' })
  await expect(weather.getByText('22 °C')).toBeVisible()
  await expect(weather.getByText('90%', { exact: true })).toBeVisible()
  await expect(weather.getByText('7 mm', { exact: true })).toBeVisible()
  await expect(weather.locator('.weather-board__bar > span')).toHaveCSS('width', /px$/)
  await expect(weather.locator('.weather-board__bar > span')).toHaveAttribute('style', 'width: 90%;')
  await page.clock.fastForward(60 * 60_000)
  await expect(weather.getByText('23 °C')).toBeVisible()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.reload()
  await expect(weather.getByText('23 °C')).toBeVisible()
  await expect(weather.getByText('Sin conexión. Se muestra la última consulta guardada.')).toBeVisible()
  await expect(weather.getByText('Última consulta exitosa')).toBeVisible()
})

test('news and aid load source previews only when opened', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: 'Video' }))
  await page.route('https://www.instagram.com/**', route => route.fulfill({ contentType: 'text/html', body: 'Publicación' }))
  await page.goto('/noticias')
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('camaronera')
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.getByRole('button', { name: 'Cargar video de YouTube' }).click()
  await expect(page.locator('iframe[title="Ver el reportaje de Televistazo"]')).toHaveAttribute('src', /youtube-nocookie.com\/embed\/DTNCA53O1Gs/)
  await page.getByRole('button', { name: 'Ocultar vista previa' }).click()
  await expect(page.locator('iframe')).toHaveCount(0)

  await page.goto('/ayuda')
  const center = page.getByText('Centro de acopio de la Prefectura de Manabí', { exact: true }).locator('..')
  await expect(center.getByText('Vigencia por confirmar')).toBeVisible()
  await expect(center.getByRole('link', { name: 'Convocatoria de la Prefectura · Instagram' })).toBeVisible()
  await center.getByRole('button', { name: 'Mostrar publicación de Instagram' }).click()
  await expect(center.locator('iframe')).toHaveAttribute('src', 'https://www.instagram.com/p/Dgk6kbpt9UR/embed/')
})

test('map shows open community requests and marks zero recorded deliveries accurately', async ({ page }) => {
  await page.route('**/rest/v1/humanitarian_requests?**', route => route.fulfill({ json: [{
    id: 'smoke-open-need', category: 'water', quantity: 20, unit: 'litros',
    city: 'Chone', region: 'Manabí', latitude: -0.7, longitude: -80.1, status: 'open',
    delivered_quantity: 0, created_at: '2026-12-10T09:00:00-05:00', updated_at: '2026-12-10T09:00:00-05:00',
  }] }))
  await page.goto('/mapa')
  await page.getByText('Solicitudes abiertas en AlertaViva (1)', { exact: true }).click()
  await expect(page.getByText(/Sin entregas registradas en AlertaViva./)).toBeVisible()
})

test('map renders referenced road geometry from a news link', async ({ page }) => {
  await page.goto('/mapa?incidente=canoa-san-vicente-road-works-2026-12-10')
  const region = page.getByRole('region', { name: 'Mapa de reportes ciudadanos' })
  await expect(region.locator('path.news-route--canoa-san-vicente-road-works-2026-12-10')).toBeVisible()
})

test('map connects needs only to centers that announced the supplies and serve the area', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T16:00:00Z'))
  await page.goto('/mapa')
  const select = page.getByLabel('Conectar comunidad con centros de acopio')
  await select.selectOption('salinas-solicita-ayuda-09-dic')
  const region = page.getByRole('region', { name: 'Centros con insumos coincidentes' })
  await expect(region.getByText('Colchones, Agua', { exact: true })).toBeVisible()
  await expect(page.locator('path.aid-connection')).toHaveCount(4)
  await expect(page.locator('path.aid-connection').first()).toBeVisible()
  await expect(region.getByText('Unidad Educativa Eloy Alfaro')).toHaveCount(0)
  await region.getByRole('link', { name: 'The Social Project · Frigo Romero' }).click()
  await expect(page.locator('.leaflet-popup-content, .map-record-sheet[open]').getByText('Colchones', { exact: true })).toBeVisible()

  await select.selectOption('tosagua-comunidades-necesidades-09-dic')
  await expect(region.getByRole('link', { name: /Casa de la Cultura/ })).toBeVisible()
  await expect(region.getByRole('link', { name: /Frigo Romero/ })).toHaveCount(0)
  await expect(page.locator('path.aid-connection')).toHaveCount(1)
})

test('community map keeps needs and documented deliveries in separate sections', async ({ page }) => {
  await page.goto('/mapa?red=san-antonio-chone-agua-03-dic')
  const summary = page.getByRole('region', { name: 'San Antonio de Chone · abastecimiento de agua' })
  await page.getByRole('link', { name: 'Ver necesidades, entregas y centros' }).press('Enter')
  await expect(summary.getByRole('heading', { name: 'San Antonio de Chone · abastecimiento de agua' })).toBeFocused()
  await expect(summary.getByText('Agua segura para consumo', { exact: true })).toBeVisible()
  await expect(summary.getByText(/no desglosa cantidades para San Antonio/)).toBeVisible()
  await expect(summary.getByRole('link', { name: 'ESPAM · jornada de entrega' })).toHaveAttribute('href', /espam.edu.ec/)
  await expect(summary.getByRole('link', { name: /Casa de la Cultura/ })).toBeVisible()

  await page.getByLabel('Conectar comunidad con centros de acopio').selectOption('la-propicia-tosagua-asistencia-07-dic')
  const propicia = page.getByRole('region', { name: 'La Propicia · atención de salud tras la inundación' })
  await expect(propicia.getByText(/Diez familias recibieron kits/)).toBeVisible()
  await expect(propicia.getByText('No hay una convocatoria compatible documentada para esta comunidad.')).toBeVisible()
})

test('map prioritizes isolated communities and distinguishes unverified deliveries from documented aid', async ({ page }) => {
  await page.goto('/mapa?red=el-verdum-tosagua-09-dic')
  const selector = page.getByLabel('Conectar comunidad con centros de acopio')
  await expect(selector.locator('optgroup').first()).toHaveAttribute('label', 'Aislamiento o acceso difícil reportado')
  const verdum = page.getByRole('region', { name: 'El Verdum · acceso colapsado y desabastecimiento' })
  await expect(verdum.getByText('Sin entregas verificadas para esta comunidad en las fuentes consultadas.')).toBeVisible()
  await expect(verdum.getByText(/Agua, Alimentos no perecibles, Pañales/)).toBeVisible()
  await expect(verdum.getByRole('link', { name: /Frigo Romero/ })).toHaveCount(0)
  await selector.selectOption('el-cerro-san-vicente-08-dic')
  const cerro = page.getByRole('region', { name: 'El Cerro · aislamiento y evacuación aérea' })
  await expect(cerro.getByText(/fue evacuada en helicóptero/)).toBeVisible()
})

test('aid distinguishes community needs from supplies accepted by donation centers', async ({ page }) => {
  await page.goto('/ayuda')
  await page.getByText(/Necesidades y accesos afectados documentados/).click()
  await expect(page.getByText('Colchones o colchonetas', { exact: true })).toBeVisible()
  const donation = page.getByText('Centro de acopio de la Prefectura de Manabí', { exact: true }).locator('..')
  await expect(donation.getByText('Agua para consumo humano', { exact: true })).toBeVisible()
  await expect(donation.getByText('Colchones o colchonetas', { exact: true })).toHaveCount(0)
  const mattressCollection = page.getByText('The Social Project · Frigo Romero', { exact: true }).locator('..')
  await expect(mattressCollection.getByText('Colchones', { exact: true })).toBeVisible()
})

test('aid directory finds documented supplies and opens the selected point on the map', async ({ page }) => {
  await page.goto('/ayuda')
  const search = page.getByRole('searchbox', { name: 'Buscar por insumo o lugar' })
  const kind = page.getByLabel('Tipo de punto')
  await kind.selectOption('shelter')
  await expect(page.getByText('Mercado Municipal de San Vicente', { exact: true })).toBeVisible()
  await expect(page.getByText('The Social Project · Frigo Romero', { exact: true })).toHaveCount(0)
  await kind.selectOption('donation')
  await search.fill('víveres portoviejo')
  await expect(page.getByText('Centro de acopio de la Prefectura de Manabí', { exact: true })).toBeVisible()
  await search.fill('colchón portoviejo')
  await expect(page.getByText('1 punto encontrado')).toBeVisible()
  await expect(page.getByText('Centro de acopio de la Prefectura de Manabí', { exact: true })).toHaveCount(0)
  await page.getByRole('link', { name: 'Ver en el mapa: The Social Project · Frigo Romero' }).click()
  await expect(page).toHaveURL(/\/mapa\?ayuda=social-project-frigo-romero$/)
  const popup = page.locator('.leaflet-popup-content, .map-record-sheet[open]')
  await expect(popup.getByText('The Social Project · Frigo Romero', { exact: true })).toBeVisible()
  await expect(popup.getByText('Colchones', { exact: true })).toBeVisible()
})

test('help offers direct access to donations, requests and assistance news', async ({ page }) => {
  await page.goto('/ayuda')
  const actions = page.getByRole('navigation', { name: 'Cómo ayudar' })
  await actions.getByRole('link', { name: /Dónde donar/ }).click()
  await expect(page.getByLabel('Tipo de punto')).toHaveValue('donation')
  await actions.getByRole('link', { name: /Quién necesita ayuda/ }).click()
  await expect(page).toHaveURL(/#solicitudes-de-ayuda$/)
  await actions.getByRole('link', { name: /Noticias de ayuda/ }).click()
  const news = page.getByRole('region', { name: 'Noticias de ayuda' })
  await expect(news.getByRole('article')).toHaveCount(3)
  await news.getByRole('link', { name: 'Ver todas las noticias de ayuda' }).click()
  await expect(page.getByRole('heading', { name: 'Noticias de ayuda', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/tema=ayuda/)
  await page.getByRole('button', { name: 'Ver todas las noticias' }).click()
  await expect(page.getByRole('heading', { name: 'Noticias de Ecuador', exact: true })).toBeVisible()
})

test('aid locations open the same destination in Google Maps and Apple Maps', async ({ page }) => {
  await page.goto('/ayuda')
  const name = 'Unidad Educativa Réplica Manta'
  const directions = page.getByRole('group', { name: `Cómo llegar a ${name}` })
  await expect(directions.getByRole('link', { name: 'Google Maps' })).toHaveAttribute('href', 'https://www.google.com/maps/dir/?api=1&destination=-0.98137%2C-80.7195')
  await expect(directions.getByRole('link', { name: 'Apple Maps' })).toHaveAttribute('href', 'https://maps.apple.com/?daddr=-0.98137%2C-80.7195')
  await expect(page.getByRole('group', { name: 'Cómo llegar a Mercado Municipal de San Vicente' })).toHaveCount(0)
  await page.getByRole('link', { name: `Ver en el mapa: ${name}` }).click()
  await expect(page.locator('.leaflet-popup, .map-record-sheet[open]').getByRole('link', { name: 'Apple Maps' })).toBeVisible()
})

test('map and report routes render usable page content', async ({ page }) => {
  const routes = [
    ['/mapa', 'Mapa de alertas'],
    ['/reportar', 'Reportar una alerta'],
    ['/ayuda', 'Ayuda humanitaria'],
    ['/perfil', 'Tu perfil'],
  ] as const
  for (const [route, heading] of routes) {
    const response = await page.goto(route)
    expect(response?.ok(), `${route} should resolve`).toBeTruthy()
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
  }
})

test('phone layout has no document-wide horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1)
})

test('PWA manifest and declared icons are served successfully', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(page.getByRole('link', { name: 'Ir al contenido' })).toBeAttached()

  const manifestPath = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(manifestPath).toBeTruthy()
  const response = await request.get(manifestPath!)
  expect(response.ok()).toBeTruthy()
  const manifest = await response.json() as { display: string; icons: Array<{ src: string }> }
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
  for (const icon of manifest.icons) {
    const iconResponse = await request.get(icon.src)
    expect(iconResponse.ok(), `PWA icon ${icon.src} should exist`).toBeTruthy()
  }

  const workerResponse = await request.get('/sw.js')
  expect(workerResponse.ok()).toBeTruthy()
  expect(workerResponse.headers()['content-type']).toContain('javascript')
})

test('unauthenticated visitor cannot access report moderation', async ({ page }) => {
  await page.goto('/gestion')
  await expect(page.getByRole('heading', { name: 'Gestión de reportes' })).toBeVisible()
  await expect(page.getByText('Acceso restringido')).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Gestión' })).toHaveCount(0)
})

test('Manabí map opens with the sourced bridge layer and supports zoom', async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({
    contentType: 'image/png',
    body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS/0AAAAASUVORK5CYII=', 'base64'),
  }))
  await page.goto('/mapa')
  const region = page.getByRole('region', { name: 'Mapa de reportes ciudadanos' })
  const news = page.getByRole('checkbox', { name: 'Noticias verificadas' })
  await expect(news).toBeChecked()
  await page.getByRole('checkbox', { name: 'Crecidas, sectores en seguimiento y acceso a ayuda' }).uncheck()
  await page.getByLabel('Filtrar noticias por tema').selectOption('bridge')
  await expect(region.getByTitle(/Prensa: Puente destruido/)).toBeVisible()
  await expect(region.locator('path.news-route')).toHaveCount(1)
  await expect(page.getByText('Trazado de referencia', { exact: true })).toBeVisible()

  const tile = region.locator('img.leaflet-tile').first()
  const firstTile = await tile.getAttribute('src')
  const zoom = firstTile?.match(/\/(\d+)\/\d+\/\d+\.png$/)?.[1]
  expect(zoom).toBeDefined()
  await region.getByRole('button', { name: 'Acercar' }).click()
  await expect(tile).toHaveAttribute('src', new RegExp(`/${Number(zoom) + 1}/\\d+/\\d+\\.png$`))
  await page.reload()
  await expect(tile).toHaveAttribute('src', new RegExp(`/${zoom}/\\d+/\\d+\\.png$`))
  await region.getByRole('button', { name: 'Alejar' }).click()
  await expect(tile).toHaveAttribute('src', new RegExp(`/${Number(zoom) - 1}/\\d+/\\d+\\.png$`))

  await news.uncheck()
  await expect(region.getByTitle(/Prensa: Puente destruido/)).toHaveCount(0)
  await page.getByRole('checkbox', { name: /Zonas susceptibles a inundaciones/ }).check()
  await expect(page.getByRole('link', { name: 'Fuente MAG' })).toBeVisible()
})

test('scheduled CAP alerts beyond the first eight include timing and official areas', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T02:00:00Z'))
  const source = 'https://cap-sources.s3.amazonaws.com/ec-inamhi-es'
  const documents = Array.from({ length: 9 }, (_, index) => `${source}/2026-12-20-22-00-${10 + index}.xml`)
  await page.route(`${source}/rss.xml`, route => route.fulfill({ contentType: 'application/rss+xml',
    body: `<rss><channel>${documents.map(url => `<item><link>${url}</link></item>`).join('')}</channel></rss>`,
  }))
  await page.route(/cap-sources\.s3\.amazonaws\.com\/ec-inamhi-es\/[0-9-]+\.xml$/, async route => {
    const scheduled = route.request().url() === documents.at(-1)
    await route.fulfill({ contentType: 'application/xml', body: `<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
      <identifier>${route.request().url()}</identifier><sender>INAMHI</sender>
      <sent>2026-12-20T16:00:00-05:00</sent><status>Actual</status><msgType>Alert</msgType><scope>Public</scope>
      <info><language>es</language><headline>Prueba de advertencia para Amazonía</headline><severity>Severe</severity>
      <onset>2026-12-21T16:00:00-05:00</onset><expires>${scheduled ? '2026-12-25T16:00:00-05:00' : '2026-12-20T17:00:00-05:00'}</expires>
      <area><areaDesc>Amazonía</areaDesc><polygon>-1,-77 -2,-77 -1,-78 -1,-77</polygon></area></info></alert>` })
  })
  await page.goto('/mapa?provincia=ecuador')
  await page.getByText('Advertencias del INAMHI (1)', { exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Prueba de advertencia para Amazonía' })).toBeVisible()
  await expect(page.getByText('Programada · Severa', { exact: true })).toBeVisible()
  await page.getByRole('checkbox', { name: 'Zonas de advertencia del INAMHI' }).check()
  await expect(page.locator('path.official-alert-area')).toHaveCount(1)
})

test('national map shows official flood susceptibility and refreshes the rainfall observations', async ({ page }) => {
  let calls = 0
  await page.clock.install()
  await page.route('**/api/cz4-rainfall', async route => {
    calls += 1
    await route.fulfill({ json: {
      kind: 'stations', checkedAt: Date.now(), partial: true,
      points: [{ code: 'M0162', canton: 'Chone', province: 'Manabí',
        latitude: -0.6308, longitude: -80.03651, date: '2026-12-18', millimeters: calls === 1 ? 7 : 8 }],
    } })
  })
  await page.goto('/mapa?provincia=ecuador')
  await expect(page.getByRole('link', { name: 'Fuente MAG' })).toBeVisible()
  await expect(page.locator('img.flood-mag-overview')).toHaveJSProperty('naturalWidth', 768)
  const monitoring = page.getByRole('region', { name: 'Monitoreo de lluvias CZ4' })
  await expect(monitoring.getByText('Mediciones del INAMHI.')).toBeVisible()
  const rainfall = page.locator('.cz4-observation')
  await expect(rainfall).toHaveCount(1)
  await page.clock.fastForward(60 * 60_000)
  await expect.poll(() => calls).toBe(2)
  await monitoring.getByText('Ver lecturas por ubicación').click()
  await expect(monitoring.getByText(/Chone \(M0162\) · 8 mm/)).toBeVisible()
  await monitoring.getByText('Últimos 7 días · Chone').click()
  await expect(monitoring.locator('.rainfall-board__week dt')).toHaveCount(7)
  await rainfall.click({ force: true })
  await expect(page.getByText('8 mm de lluvia diaria medida')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Monitoreo de lluvias CZ4 e INAMHI' }).uncheck()
  await expect(rainfall).toHaveCount(0)
})

test('map quick views expose the layers relevant to each task', async ({ page }) => {
  await page.goto('/mapa')
  await page.getByText('Más capas y vistas', { exact: true }).click()
  const views = page.getByRole('group', { name: 'Vistas rápidas del mapa' })
  const help = page.getByRole('checkbox', { name: 'Refugios y centros de acopio' })
  const rain = page.getByRole('checkbox', { name: 'Monitoreo de lluvias CZ4 e INAMHI' })
  await views.getByRole('button', { name: 'Buscar ayuda' }).click()
  await expect(help).toBeChecked()
  await expect(rain).not.toBeChecked()
  await views.getByRole('button', { name: 'Lluvias' }).click()
  await expect(rain).toBeChecked()
  await expect(help).not.toBeChecked()
  await views.getByRole('button', { name: 'Todo' }).click()
  await expect(help).toBeChecked()
  await page.getByRole('combobox', { name: 'Provincia', exact: true }).selectOption('continental')
  await expect(page).toHaveURL(/provincia=continental/)
})

test('visitors can find community donation campaigns by supplies and category', async ({ page }) => {
  await page.goto('/ayuda')
  const directory = page.getByRole('region', { name: 'Servicios y apoyo en Ecuador' })
  await directory.getByRole('searchbox').fill('colchones')
  await expect(directory.getByRole('heading', { name: 'Club Rotario de Manta' })).toBeVisible()
  await expect(directory.getByRole('heading', { name: 'Octopus Multiservices S.A.S.' })).toBeVisible()
  await directory.getByRole('combobox', { name: 'Tipo de apoyo comunitario' }).selectOption('donations')
  await expect(directory.getByRole('heading', { name: 'Octopus Multiservices S.A.S.' })).toHaveCount(0)
})

test('Manta campaign posters show unconfirmed coordination and map the beneficiary neighborhood', async ({ page }) => {
  await page.route('**/api/ayuda-manta', route => route.fulfill({ status: 502, json: {} }))
  await page.goto('/ayuda?apoyo=coordination&zona=Manab%C3%AD#apoyo-comunitario')
  const support = page.getByRole('region', { name: 'Servicios y apoyo en Ecuador' })
  await expect(support.getByRole('heading', { name: /Jóvenes de Manabí/ })).toBeVisible()
  await expect(support.getByRole('heading', { name: /Donación de juguetes/ })).toBeVisible()
  const miraflores = support.getByRole('heading', { name: /Miraflores · pedido de insumos/ }).locator('..')
  await expect(miraflores.getByText('Vigencia por confirmar')).toBeVisible()
  await expect(miraflores.getByRole('link', { name: /Google Maps|Apple Maps/ })).toHaveCount(0)
  await miraflores.getByRole('link', { name: 'Ver el barrio en el mapa' }).click()
  await openMapRecord(page, /Miraflores · pedido de insumos de primeros auxilios/)
  const popup = page.locator('.leaflet-popup, .map-record-sheet[open]')
  await expect(popup.getByText('Botiquines de primeros auxilios', { exact: true })).toBeVisible()
  await expect(popup.getByRole('link', { name: /afectación documentada en Miraflores/ })).toBeVisible()
})

test('Guayaquil shows the Manta fundraiser separately from documented donation centers', async ({ page }) => {
  await page.goto('/ayuda?zona=Guayas#apoyo-comunitario')
  const directory = page.getByRole('region', { name: 'Servicios y apoyo en Ecuador' })
  const fundraiser = directory.getByRole('heading', { name: 'Manta nos necesita', exact: true }).locator('..')
  await expect(fundraiser.getByText('Guayaquil · recogida en un punto acordado')).toBeVisible()
  await expect(fundraiser.getByText(/23 de diciembre/)).toBeVisible()
  await expect(fundraiser.getByText(/alimento seco y húmedo/)).toBeVisible()
  await expect(fundraiser.getByRole('link', { name: 'Google Maps' })).toHaveCount(0)
  await directory.getByRole('combobox', { name: 'Tipo de apoyo comunitario' }).selectOption('donations')
  await expect(fundraiser).toHaveCount(0)
  await expect(directory.getByText(/José Mascote, entre Julián Coronel y Piedrahita/)).toBeVisible()
  const warehouse = directory.getByRole('heading', { name: 'Bodegas de donaciones de la Junta de Beneficencia' }).locator('..')
  await expect(warehouse.getByRole('link', { name: 'Google Maps' })).toHaveAttribute('href', /destination=Jos%C3%A9%20Mascote/)
})

test('Quito lists the Maneki drive as coordination pending', async ({ page }) => {
  await page.goto('/ayuda?zona=Pichincha#apoyo-comunitario')
  const campaign = page.getByRole('heading', { name: /Maneki Cat Café/ }).locator('..')
  await expect(campaign.getByText(/transportadoras y alimento/)).toBeVisible()
  await expect(campaign.getByText(/horario de recepción pendientes/)).toBeVisible()
  await expect(campaign.getByRole('link', { name: 'Google Maps' })).toHaveCount(0)
})

test('the documented airport donation point opens the public terminal in both map apps', async ({ page }) => {
  await page.goto('/mapa?ayuda=san-vicente-los-perales-acopio')
  const popup = page.locator('.leaflet-popup, .map-record-sheet[open]')
  await expect(popup.getByText('Acopio reportado · Los Perales')).toBeVisible()
  await expect(popup.getByRole('link', { name: 'Google Maps' })).toHaveAttribute('href', /destination=-0.60136%2C-80.4074/)
  await expect(popup.getByRole('link', { name: 'Apple Maps' })).toHaveAttribute('href', /daddr=-0.60136%2C-80.4074/)
  await expect(popup.getByRole('link', { name: /SitRep 153/ })).toBeAttached()
})

test('free services include the poster and public assistance channels', async ({ page }) => {
  await page.goto('/ayuda')
  await page.getByRole('link', { name: 'Servicios sin costo', exact: true }).click()
  await expect(page).toHaveURL(/apoyo=services#apoyo-comunitario/)
  const directory = page.getByRole('region', { name: 'Servicios y apoyo en Ecuador' })
  await expect(directory.getByRole('combobox', { name: 'Tipo de apoyo comunitario' })).toHaveValue('services')
  const province = directory.getByRole('combobox', { name: 'Provincia o cobertura' })
  await province.selectOption('Guayas')
  await expect(directory.getByRole('heading', { name: 'Veterinaria municipal gratuita de ProAnimal' })).toBeVisible()
  await expect(directory.getByRole('heading', { name: 'Octopus Multiservices S.A.S.' })).toHaveCount(0)
  await province.selectOption('Los Ríos')
  await expect(directory.getByRole('heading', { name: 'Filtros de agua para comunidades de Pimocha' })).toBeVisible()
  await province.selectOption('Manabí')
  await expect(directory.getByRole('heading', { name: 'Octopus Multiservices S.A.S.' })).toBeVisible()
  await province.selectOption('Ecuador')
  await expect(directory.getByRole('link', { name: 'Llamar al 171' }).first()).toHaveAttribute('href', 'tel:171')
  await province.selectOption('Manabí')
  await directory.getByRole('searchbox').fill('arriendo')
  await expect(directory.getByRole('article')).toHaveCount(1)
  await expect(directory.getByRole('link', { name: 'MIT · Atención para el incentivo de arrendamiento' })).toBeVisible()
  await directory.getByRole('searchbox').clear()
  await province.selectOption('Santa Elena')
  await expect(directory.getByRole('heading', { name: 'Reportes de fugas y reboses · Aguapen EP' })).toBeVisible()
  await expect(directory.getByRole('link', { name: 'Llamar al +59343716200' })).toHaveAttribute('href', 'tel:+59343716200')
})

test('home shows open aid requests with amounts, nearby priority and news sources', async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: -0.7, longitude: -80.1 })
  await page.route('**/rest/v1/humanitarian_requests?**', route => route.fulfill({ json: [
    { id: 'nearby-water', category: 'water', quantity: 20, unit: 'litros', city: 'Chone', region: 'Manabí',
      latitude: -0.7, longitude: -80.1, status: 'open', delivered_quantity: 0,
      created_at: '2026-12-10T09:00:00-05:00', updated_at: '2026-12-10T09:00:00-05:00' },
    { id: 'faraway-food', category: 'food', quantity: 10, unit: 'kits', city: 'Loja', region: 'Loja',
      latitude: -4, longitude: -79.2, status: 'open', delivered_quantity: 0,
      created_at: '2026-12-11T09:00:00-05:00', updated_at: '2026-12-11T09:00:00-05:00' },
  ] }))
  await page.goto('/')
  const needs = page.getByRole('region', { name: 'Pedidos abiertos' })
  await expect(needs.getByRole('listitem').first()).toContainText('Loja')
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click()
  await expect(needs.getByRole('listitem').first()).toContainText('20 litros')
  await expect(needs.getByRole('listitem').first()).toContainText('A menos de 1 km')
  const news = page.getByRole('region', { name: 'Últimas noticias y avisos' })
  await expect(news.getByRole('article')).toHaveCount(3)
  await expect(news.getByRole('link', { name: 'Fuente', exact: true }).first()).toBeVisible()
})

test('the home map can show and remove the visitor location', async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: -2.17099, longitude: -79.92236 })
  await page.goto('/')
  const controls = page.getByRole('group', { name: 'Ubicación en el mapa de Inicio' })
  await controls.getByRole('button', { name: 'Usar mi ubicación' }).click()
  const marker = page.getByRole('region', { name: 'Mapa de reportes ciudadanos' }).getByTitle('Tu ubicación aproximada')
  await expect(marker).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Mapa de calor de reportes' })).not.toBeChecked()
  await controls.getByRole('button', { name: 'Quitar mi ubicación' }).click()
  await expect(marker).toHaveCount(0)
})

test('the main map can center on the visitor and remove the location marker', async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: -2.17099, longitude: -79.92236 })
  await page.goto('/mapa?provincia=Manab%C3%AD')
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click()
  await expect(page.getByRole('heading', { name: 'A 15 km de tu ubicación' })).toBeVisible()
  const nearby = page.getByRole('region', { name: 'Avisos de esta zona' })
  await expect(nearby.locator('summary').getByText(/Guayaquil reportó acumulación/)).toBeVisible()
  await expect(nearby.locator('summary').getByText(/Miraflores · inundación/)).toHaveCount(0)
  const map = page.getByRole('region', { name: 'Mapa de reportes ciudadanos' })
  const marker = map.getByTitle('Tu ubicación aproximada')
  await expect(marker).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Provincia', exact: true })).toHaveValue('')
  await expect(map.locator('img.leaflet-tile[src*="/13/"]').first()).toBeAttached()
  await page.getByRole('button', { name: 'Quitar mi ubicación' }).click()
  await expect(marker).toHaveCount(0)
})

test('Manabí focus shows a topic summary and incident details without zoom', async ({ page }) => {
  await page.goto('/mapa')
  await page.getByRole('button', { name: 'Centrar en Manabí' }).click()
  const overview = page.getByRole('region', { name: 'Manabí', exact: true })
  await expect(overview.getByRole('link', { name: 'Ver fichas sin acercar' })).toHaveAttribute('href', '#map-focus-list')
  await expect(page.getByRole('checkbox', { name: 'Monitoreo de lluvias CZ4 e INAMHI' })).not.toBeChecked()
  const notices = page.getByRole('region', { name: 'Avisos de esta zona' })
  const tabs = page.getByRole('group', { name: 'Filtrar avisos de esta zona' })
  await tabs.getByRole('button', { name: 'Afectaciones', exact: true }).click()
  const miraflores = notices.locator('details').filter({ has: page.locator('summary').getByText('Miraflores · inundación reportada', { exact: true }) })
  await miraflores.locator('summary').click()
  await expect(miraflores.getByText('Solución parcial reportada', { exact: true })).toBeVisible()
  await tabs.getByRole('button', { name: 'Vías', exact: true }).click()
  await expect(notices.locator('summary').getByText(/Puente destruido/)).toBeVisible()
  await expect(notices.locator('summary').getByText(/Miraflores · inundación/)).toHaveCount(0)
})

test('news can prioritize nearby articles and show the visitor location on the map', async ({ page, context }) => {
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation({ latitude: -0.56971, longitude: -80.1776 })
  await page.goto('/noticias')
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('danda')
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click()
  const map = page.getByRole('region', { name: 'Mi ubicación y noticias cercanas' })
  await expect(map.getByTitle('Tu ubicación aproximada')).toBeVisible()
  const feed = page.getByRole('region', { name: 'Publicaciones de Ecuador' })
  await expect(feed.getByRole('article').first().getByRole('heading')).toHaveText('Desbordamiento del río Danda en la parroquia Boyacá')
  await expect(feed.getByText('A menos de 100 m')).toBeVisible()
  await page.getByRole('button', { name: 'Quitar mi ubicación' }).click()
  await expect(map).toHaveCount(0)
  await expect(page.getByRole('searchbox', { name: 'Buscar noticias' })).toHaveValue('danda')
})

test('visitors can read more news and find the sourced provincial animal figures', async ({ page }) => {
  await page.goto('/noticias')
  const feed = page.getByRole('region', { name: 'Publicaciones de Ecuador' })
  await expect(feed.getByRole('article')).toHaveCount(12)
  await page.getByRole('button', { name: 'Ver más noticias' }).click()
  await expect(feed.getByRole('article')).toHaveCount(24)
  await expect(feed.getByRole('heading').nth(12)).toBeFocused()
  await page.getByRole('searchbox', { name: 'Buscar noticias' }).fill('impacto pecuario')
  const report = feed.getByRole('article', { name: 'Balance oficial de animales afectados por las lluvias en Manabí' })
  await expect(report.getByText(/705 animales afectados y 1.857 animales muertos/)).toBeVisible()
  await expect(report.getByRole('link', { name: /Informe de situación 153/ })).toHaveAttribute('href', /\.pdf#page=4$/)
})
