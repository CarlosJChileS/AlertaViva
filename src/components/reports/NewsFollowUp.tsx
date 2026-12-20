import { followUpLabels, getNewsFollowUp } from '@/integrations/news/followUp'

const formatDate = new Intl.DateTimeFormat('es-EC', { dateStyle: 'medium', timeZone: 'America/Guayaquil' })

export function NewsFollowUp({ id }: { id: string }) {
  const followUp = getNewsFollowUp(id)
  return <div className="news-follow-up" data-status={followUp?.status ?? 'unknown'}>
    <p><strong>{followUpLabels[followUp?.status ?? 'unknown']}</strong>
      {followUp && <> · <time dateTime={followUp.date}>{formatDate.format(new Date(`${followUp.date}T12:00:00-05:00`))}</time></>}
    </p>
    {followUp ? <>
      <p>{followUp.action}</p>
      <a href={followUp.source.url} target="_blank" rel="noreferrer">{followUp.source.label}</a>
    </> : <p>El desenlace del incidente sigue por confirmar.</p>}
  </div>
}
