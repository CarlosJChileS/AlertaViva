import { useState, type FormEvent } from 'react'
import { supabase } from '@/lib/alertaviva'
import type { NewsCandidate } from '@/lib/newsReview'
import { manabiCatalog } from '@/integrations/manabiCatalog'
import { provincialBriefs } from '@/integrations/news/provincialBriefs'
import { usePublishedNews } from '@/integrations/news/usePublishedNews'
import { followUpLabels } from '@/integrations/news/followUp'
import { useNewsFollowUps } from '@/integrations/news/FollowUpProvider'

const allowedStatuses = ['responding', 'partial', 'resolved'] as const
const todayInEcuador = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })

export function NewsFollowUpEditor({ candidates }: { candidates: readonly NewsCandidate[] }) {
  const published = usePublishedNews()
  const { refresh } = useNewsFollowUps()
  const [candidate, setCandidate] = useState('')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<{ error: boolean; text: string }>()
  const selectedSource = candidates.find(item => item.canonical_url === candidate)
  const items = [...published, ...manabiCatalog, ...provincialBriefs]

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || saving) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const value = (name: string) => String(fields.get(name) ?? '').trim()
    setSaving(true)
    setResult(undefined)
    try {
      const sourceUrl = new URL(value('source_url'))
      if (sourceUrl.protocol !== 'https:' || sourceUrl.username || sourceUrl.password) {
        setResult({ error: true, text: 'Usa un enlace HTTPS público y sin credenciales.' })
        return
      }
      const { error } = await supabase.from('incident_follow_ups').upsert({
        news_id: value('news_id'), observed_on: value('observed_on'), status: value('status'),
        action: value('action'), pending: value('pending'),
        source_label: value('source_label'), source_url: sourceUrl.href,
      })
      if (error) throw error
      form.reset()
      setCandidate('')
      refresh?.()
      setResult({ error: false, text: 'Seguimiento publicado.' })
    } catch {
      setResult({ error: true, text: 'No se pudo publicar. Comprueba tus permisos, el enlace y los campos.' })
    } finally {
      setSaving(false)
    }
  }

  return <details className="news-review__editor">
    <summary>Publicar seguimiento de un incidente</summary>
    <p className="field__hint">Comprueba que la fuente corresponde al mismo incidente y registra el alcance exacto de la respuesta.</p>
    <form className="form" onSubmit={event => void save(event)}>
      <label className="field">Noticia original
        <select className="select" name="news_id" required defaultValue="">
          <option value="">Seleccionar noticia</option>
          {items.map(item => <option key={item.id} value={item.id}>{item.title} · {item.canton}</option>)}
        </select>
      </label>
      <label className="field">Usar publicación detectada como fuente
        <select className="select" value={candidate} onChange={event => setCandidate(event.target.value)}>
          <option value="">Ingresar otra fuente</option>
          {candidates.map(item => <option key={item.canonical_url} value={item.canonical_url}>{item.title}</option>)}
        </select>
      </label>
      <label className="field">Estado
        <select className="select" name="status">{allowedStatuses.map(status => <option key={status} value={status}>{followUpLabels[status]}</option>)}</select>
      </label>
      <label className="field">Qué se hizo<textarea className="textarea" name="action" maxLength={1000} required /></label>
      <label className="field">Qué falta<textarea className="textarea" name="pending" maxLength={1000} required /></label>
      <div key={candidate} className="news-review__form-grid">
        <label className="field">Fecha de la actualización
          <input className="input" name="observed_on" type="date" defaultValue={selectedSource?.published_at.slice(0, 10)} max={todayInEcuador.format(new Date())} required />
        </label>
        <label className="field">Nombre de la fuente
          <input className="input" name="source_label" defaultValue={selectedSource?.title.slice(0, 160)} maxLength={160} required />
        </label>
        <label className="field">Enlace a la fuente
          <input className="input" name="source_url" type="url" defaultValue={selectedSource?.canonical_url} maxLength={1024} required />
        </label>
      </div>
      <button className="button button--primary" disabled={saving} type="submit">{saving ? 'Publicando…' : 'Publicar seguimiento'}</button>
      {result && <p role={result.error ? 'alert' : 'status'}>{result.text}</p>}
    </form>
  </details>
}
