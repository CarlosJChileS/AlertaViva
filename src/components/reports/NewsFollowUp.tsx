import { followUpLabels } from '@/integrations/news/followUp'
import { useNewsFollowUps } from '@/integrations/news/FollowUpProvider'

const formatDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'America/Guayaquil' })

export function NewsFollowUp({ id }: { id: string }) {
  const followUp = useNewsFollowUps().lookup(id)
  return <div className="news-follow-up" data-status={followUp?.status ?? 'unknown'}>
    <p><strong>{followUpLabels[followUp?.status ?? 'unknown']}</strong>
      {followUp && <> · <time dateTime={followUp.date}>{formatDate.format(new Date(`${followUp.date}T12:00:00-05:00`))}</time></>}
    </p>
    {followUp ? <>
      <p><strong>Qué se hizo</strong> · {followUp.action}</p>
      {followUp.pending && <p><strong>Qué falta</strong> · {followUp.pending}</p>}
      <a href={followUp.source.url} target="_blank" rel="noreferrer">{followUp.source.label}</a>
    </> : <p>El desenlace del incidente sigue por confirmar.</p>}
  </div>
}
