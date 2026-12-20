import { createClient, type Session } from '@supabase/supabase-js'
import { subscribeToRefresh } from '@/integrations/refresh'

export const aidPointCategories = ['donation_center', 'community_shelter', 'aid_service'] as const

export const reportCategories = [
  'flood', 'flooded_street', 'river_overflow', 'blocked_road',
  'affected_home', 'landslide', 'service_interruption', 'affected_animals',
  'earthquake_damage', 'volcanic_ash', 'wildfire', 'coastal_event', 'storm_damage', 'drought_impact',
  ...aidPointCategories,
] as const

export const isAidPoint = (category: ReportCategory) => aidPointCategories.some(value => value === category)
export const reportSeverities = ['low', 'medium', 'high', 'critical'] as const
export const reportStatuses = ['pending', 'corroborated', 'verified', 'resolved', 'rejected'] as const

export type ReportCategory = typeof reportCategories[number]
export type ReportSeverity = typeof reportSeverities[number]
export type ReportStatus = typeof reportStatuses[number]
export type Profile = {
  id: string
  display_name: string | null
  role: 'citizen' | 'moderator' | 'admin'
  created_at: string
}
export type ReportInput = {
  category: ReportCategory
  description: string
  latitude: number
  longitude: number
  severity: ReportSeverity
  country_code?: string
  region?: string | null
  city?: string | null
}
export type Report = ReportInput & {
  id: string
  user_id: string
  country_code: string
  region: string | null
  city: string | null
  status: ReportStatus
  confirmation_count: number
  is_demo: boolean
  created_at: string
  updated_at: string
}

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null

function client() {
  if (!supabase) throw new Error('El servicio de reportes aún no está configurado.')
  return supabase
}

function unwrap<T extends { data: unknown; error: { code?: string; message: string } | null }>(response: T): T['data'] {
  if (response.error) {
    const messages: Record<string, string> = {
      '23505': 'Ya registraste esta acción.',
      '42501': 'Tu cuenta no tiene permiso para realizar esta acción.',
      '23514': 'Revisa los campos y los límites del formulario.',
      invalid_credentials: 'El correo o la contraseña no coinciden.',
      email_not_confirmed: 'Confirma tu correo para iniciar sesión.',
      email_address_not_authorized: 'El registro por correo aún no está habilitado para esta dirección.',
      weak_password: 'Elige una contraseña más robusta.',
      over_email_send_rate_limit: 'Espera antes de pedir otro correo de confirmación.',
    }
    const message = messages[response.error.code ?? '']
    if (message) throw new Error(message)
    throw new Error(
      response.error.code === '22023' ? response.error.message : 'No se pudo completar la operación. Inténtalo de nuevo.',
    )
  }
  return response.data
}

export async function getSession() {
  return supabase ? unwrap(await supabase.auth.getSession()).session : null
}

export function onAuthChange(callback: (session: Session | null) => void) {
  const subscription = supabase?.auth.onAuthStateChange(
    (_event, session) => queueMicrotask(() => callback(session)),
  ).data.subscription
  return () => subscription?.unsubscribe()
}

export async function signIn(email: string, password: string) {
  return unwrap(await client().auth.signInWithPassword({ email: email.trim(), password })).session
}

export async function signUp(email: string, password: string) {
  const { data, error } = await client().auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: new URL('/perfil', window.location.origin).href },
  })
  return unwrap({ data, error }).session
}

export async function signOut() {
  const { error } = await client().auth.signOut()
  if (error) throw error
}

export async function getProfile(userId: string): Promise<Profile | null> {
  return unwrap(await client().from('profiles').select('*').eq('id', userId).maybeSingle())
}

export async function isDemoSession(): Promise<boolean> {
  return unwrap(await client().rpc('is_demo_session')) === true
}

export const volunteerCategories = {
  collection: 'Acopio y clasificación',
  distribution: 'Distribución coordinada',
  remote: 'Apoyo a distancia',
  animals: 'Apoyo a animales',
  cleanup: 'Limpieza coordinada',
} as const

export type VolunteerGroupInput = {
  name: string
  province: string
  canton: string
  category: keyof typeof volunteerCategories
  activity: string
  schedule: string | null
  capacity: number
}

export type VolunteerGroup = VolunteerGroupInput & {
  id: string
  member_count: number
  is_open: boolean
  is_owner: boolean
  joined: boolean
}

export async function listVolunteerGroups(province: string): Promise<VolunteerGroup[]> {
  return unwrap(await client().rpc('list_volunteer_groups', { p_province: province || null })) ?? []
}

export async function saveVolunteerGroup(input: VolunteerGroupInput, id?: string) {
  const groups = client().from('volunteer_groups')
  if (id) unwrap(await groups.update(input).eq('id', id).select('id').single())
  else unwrap(await groups.insert(input))
}

export async function setVolunteerGroupOpen(id: string, isOpen: boolean) {
  unwrap(await client().from('volunteer_groups').update({ is_open: isOpen }).eq('id', id).select('id').single())
}

export async function setVolunteerMembership(id: string, joined: boolean) {
  const memberships = client().from('volunteer_memberships')
  if (joined) {
    const response = await memberships.insert({ group_id: id })
    if (response.error?.code !== '23505') unwrap(response)
  } else unwrap(await memberships.delete().eq('group_id', id))
}

export async function setProfileRole(profileId: string, role: Profile['role']): Promise<Profile> {
  return unwrap(await client().rpc('set_profile_role', { p_profile_id: profileId, p_role: role }))
}

export async function listReports(): Promise<Report[]> {
  return unwrap(await client().from('citizen_reports').select('*').order('created_at', { ascending: false }).limit(200)) ?? []
}

const approximate = (coordinate: number) => Math.round(coordinate * 100) / 100

export async function createReport(input: ReportInput): Promise<string> {
  if (!Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)) {
    throw new Error('Selecciona una ubicación válida.')
  }
  const row = unwrap(await client().from('citizen_reports').insert({
    category: input.category,
    description: input.description.trim(),
    latitude: approximate(input.latitude),
    longitude: approximate(input.longitude),
    severity: input.severity,
    country_code: input.country_code?.trim().toUpperCase() || 'EC',
    region: input.region?.trim() || null,
    city: input.city?.trim() || null,
  }).select('id').single())
  if (!row) throw new Error('No se recibió el identificador del reporte.')
  return row.id
}

export async function listMyConfirmations(): Promise<string[]> {
  const rows = unwrap(await client().from('report_confirmations').select('report_id'))
  return rows?.map(row => row.report_id) ?? []
}

export async function confirmReport(reportId: string): Promise<void> {
  unwrap(await client().from('report_confirmations').insert({ report_id: reportId }))
}

export async function moderateReport(reportId: string, status: ReportStatus): Promise<void> {
  unwrap(await client().rpc('moderate_report', { p_report_id: reportId, p_status: status }))
}

let channelId = 0
function subscribeTable(
  table: string,
  onChange: () => void,
  onStatus?: (status: string) => void,
) {
  if (!supabase) return () => {}
  const db = supabase
  const channel = db.channel(`alertaviva-${table}-${++channelId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, onChange)
    .on('system', {}, ({ extension, status }) => {
      if (extension === 'postgres_changes' && status === 'ok') onChange()
    })
    .subscribe(status => {
      onStatus?.(status)
      if (status === 'SUBSCRIBED') onChange()
    })
  const stopRefresh = subscribeToRefresh(onChange)
  return () => {
    stopRefresh()
    void db.removeChannel(channel)
  }
}

export function subscribeReports(onChange: () => void, onStatus?: (status: string) => void) {
  return subscribeTable('report_activity', onChange, onStatus)
}

export const needCategories = ['water', 'food', 'clothing', 'hygiene', 'shelter', 'transport', 'animal_aid'] as const
export type NeedCategory = typeof needCategories[number]
export type NeedInput = {
  category: NeedCategory
  description: string
  quantity: number
  unit: string
  latitude: number
  longitude: number
  country_code?: string
  region?: string | null
  city?: string | null
}
export type Need = NeedInput & {
  id: string
  user_id: string
  status: 'open' | 'fulfilled' | 'cancelled'
  is_demo: boolean
  committed_quantity: number
  delivered_quantity: number
  created_at: string
  updated_at: string
}
export type Offer = {
  id: string
  request_id: string
  user_id: string
  quantity: number
  delivered_quantity: number
  created_at: string
}

export async function listNeeds(): Promise<Need[]> {
  return unwrap(await client().from('humanitarian_requests').select('*').order('created_at', { ascending: false }).limit(200)) ?? []
}

export async function createNeed(input: NeedInput): Promise<void> {
  if (!Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)) {
    throw new Error('Selecciona una ubicación válida.')
  }
  unwrap(await client().from('humanitarian_requests').insert({
    category: input.category,
    description: input.description.trim(),
    quantity: input.quantity,
    unit: input.unit.trim(),
    latitude: approximate(input.latitude),
    longitude: approximate(input.longitude),
    country_code: input.country_code?.trim().toUpperCase() || 'EC',
    region: input.region?.trim() || null,
    city: input.city?.trim() || null,
  }))
}

export async function listMyOffers(): Promise<Offer[]> {
  return unwrap(await client().from('humanitarian_offers').select('*').order('created_at', { ascending: false }).limit(200)) ?? []
}

export async function offerResources(needId: string, quantity: number): Promise<Offer> {
  return unwrap(await client().rpc('offer_resources', { p_request_id: needId, p_quantity: quantity }))
}

export async function recordDelivery(offerId: string, quantity: number): Promise<Offer> {
  return unwrap(await client().rpc('record_delivery', { p_offer_id: offerId, p_quantity: quantity }))
}

export function subscribeNeeds(onChange: () => void, onStatus?: (status: string) => void) {
  return subscribeTable('humanitarian_activity', onChange, onStatus)
}

async function compressImage(file: File): Promise<Blob> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) {
    throw new Error('Selecciona una foto JPEG, PNG o WebP de hasta 15 MB.')
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('No se pudo abrir la imagen.')
  })
  try {
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height))
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('No se pudo preparar la imagen.')
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const image = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8))
    if (!image || image.size > 2 * 1024 * 1024) throw new Error('No se pudo reducir la imagen a 2 MB.')
    return image
  } finally {
    bitmap.close()
  }
}

export async function uploadReportImage(reportId: string, file: File): Promise<void> {
  const db = client()
  const { user } = unwrap(await db.auth.getUser())
  if (!user) throw new Error('Inicia sesión para adjuntar una foto.')
  const image = await compressImage(file)
  const path = `${user.id}/${reportId}/${crypto.randomUUID()}.jpg`
  const bucket = db.storage.from('report-evidence')
  unwrap(await bucket.upload(path, image, { contentType: 'image/jpeg' }))
  const { error } = await db.from('report_images').insert({ report_id: reportId, object_path: path })
  if (error) {
    await bucket.remove([path])
    throw new Error(error.message)
  }
}

export async function listReportImages(reportId: string): Promise<string[]> {
  const db = client()
  const images = unwrap(await db.from('report_images').select('object_path').eq('report_id', reportId).limit(5)) ?? []
  return Promise.all(images.map(async ({ object_path }) => {
    const data = unwrap(await db.storage.from('report-evidence').createSignedUrl(object_path, 300))
    if (!data) throw new Error('No se pudo abrir la evidencia.')
    return data.signedUrl
  }))
}
