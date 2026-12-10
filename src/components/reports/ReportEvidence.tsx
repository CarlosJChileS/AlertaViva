import { useState } from 'react'
import { listReportImages } from '@/lib/alertaviva'

export function ReportEvidence({ reportId }: { reportId: string }) {
  const [open, setOpen] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function toggle() {
    if (open) {
      setOpen(false)
      setImages([])
      return
    }
    setOpen(true)
    setLoading(true)
    setError('')
    try {
      setImages(await listReportImages(reportId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo consultar la evidencia.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="stack">
      <button className="button button--secondary" type="button" onClick={() => void toggle()} disabled={loading} aria-expanded={open}>
        {open ? 'Cerrar evidencia' : 'Consultar evidencia'}
      </button>
      {open && (
        <div className="evidence-grid" aria-live="polite">
          {loading && <p className="field__hint">Cargando evidencia…</p>}
          {error && <p className="inline-error">{error}</p>}
          {!loading && !error && images.length === 0 && <p className="field__hint">El reporte no tiene fotos adjuntas.</p>}
          {images.map((url) => <img key={url} src={url} alt="Fotografía adjunta al reporte" width="320" loading="lazy" />)}
        </div>
      )}
    </div>
  )
}
