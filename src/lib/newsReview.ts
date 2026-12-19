import { supabase } from './alertaviva'
import type { ManabiNewsCategory, ManabiNewsItem } from '@/integrations/news/manabi'

export type NewsCandidate = {
  canonical_url: string
  source: string
  title: string
  published_at: string
  discovered_at: string
  status: 'pending' | 'published' | 'dismissed'
}

type ReviewDetails = { summary: string; category: ManabiNewsCategory; canton: string; latitude: number; longitude: number }
type PublishedNews = ReviewDetails & Pick<NewsCandidate, 'canonical_url' | 'source' | 'title' | 'published_at'> & { province: string }

const sourceNames: Readonly<Record<string, string>> = {
  'prefectura-manabi': 'Prefectura de Manabí',
  sngr: 'Secretaría Nacional de Gestión de Riesgos',
  'el-diario': 'El Diario',
  'manabi-noticias': 'Manabí Noticias',
}

export async function listNewsReview(): Promise<NewsCandidate[]> {
  if (!supabase) throw new Error('El servicio de noticias no está configurado.')
  const { data, error } = await supabase.rpc('list_news_review')
  if (error) throw new Error('No se pudieron cargar las noticias para revisión.')
  return data ?? []
}

export async function reviewNewsCandidate(url: string, action: 'publish' | 'dismiss', details?: ReviewDetails) {
  if (!supabase) throw new Error('El servicio de noticias no está configurado.')
  const { error } = await supabase.rpc('review_news_candidate', {
    p_url: url,
    p_action: action,
    p_summary: details?.summary,
    p_category: details?.category,
    p_canton: details?.canton,
    p_latitude: details?.latitude,
    p_longitude: details?.longitude,
  })
  if (!error) return
  if (error.code === '42501') throw new Error('Tu cuenta no puede revisar noticias.')
  if (error.code === '22023' || error.code === '23514') throw new Error('Revisa la categoría, la descripción y la ubicación en Ecuador.')
  throw new Error('No se pudo guardar la decisión. Actualiza la bandeja e inténtalo de nuevo.')
}

export async function listPublishedNews(signal: AbortSignal): Promise<ManabiNewsItem[]> {
  if (!supabase) return []
  const { data, error } = await supabase.from('published_news')
    .select('canonical_url,source,title,published_at,summary,category,canton,latitude,longitude,province')
    .order('published_at', { ascending: false }).limit(200).abortSignal(signal).returns<PublishedNews[]>()
  if (error) throw new Error('No se pudieron cargar las noticias verificadas.')
  return (data ?? []).map(row => ({
    id: `publicada-${row.canonical_url}`,
    title: row.title,
    summary: row.summary,
    category: row.category,
    canton: row.canton,
    province: row.province ?? 'Manabí',
    latitude: row.latitude,
    longitude: row.longitude,
    eventDate: '',
    publishedAt: row.published_at,
    origin: row.source === 'sngr' || row.source === 'prefectura-manabi' ? 'official' : undefined,
    reviewed: true,
    sources: [{ label: sourceNames[row.source] ?? 'Publicación original', url: row.canonical_url }],
  }))
}
