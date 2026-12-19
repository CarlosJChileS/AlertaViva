import { useState } from 'react'
import { ArrowUpRight, Camera, Film } from 'lucide-react'
import './source-media.css'

export type SourceMediaLink = {
  label: string
  url: string
  preview?: 'video' | 'post'
  imageUrl?: string
}

function previewFor(media: SourceMediaLink) {
  const url = URL.parse(media.url)
  if (url?.protocol !== 'https:') return null
  const video = url.hostname === 'www.youtube.com' && url.pathname === '/watch' ? url.searchParams.get('v') : null
  if (video && /^[\w-]{11}$/.test(video)) {
    return { url: `https://www.youtube-nocookie.com/embed/${video}`, kind: 'video', action: 'Cargar video de YouTube' }
  }
  if (media.preview === 'video' && url.hostname === 'rudo.video' && /^\/vod\/[\w-]+$/.test(url.pathname)) {
    return { url: url.href, kind: 'video', action: 'Cargar video del reportaje' }
  }
  if (media.preview === 'post' && url.hostname === 'www.instagram.com' && /^\/p\/[\w-]+\/$/.test(url.pathname)) {
    return { url: `https://www.instagram.com${url.pathname}embed/`, kind: 'post', action: 'Mostrar publicación de Instagram' }
  }
  return null
}

function MediaItem({ media, inline }: { media: SourceMediaLink; inline: boolean }) {
  const [open, setOpen] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const preview = inline ? previewFor(media) : null
  const image = inline && media.imageUrl && URL.parse(media.imageUrl)?.protocol === 'https:' ? media.imageUrl : undefined
  const Icon = preview?.kind === 'video' ? Film : Camera

  return (
    <li className="source-media__item">
      <div className="source-media__row">
        <Icon aria-hidden="true" size={17} />
        <a href={media.url} target="_blank" rel="noreferrer">{media.label}<ArrowUpRight aria-hidden="true" size={14} /></a>
      </div>
      {image && <>
        <button className="button button--secondary source-media__toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Ocultar foto' : 'Ver foto aquí'}
        </button>
        {open && (imageFailed
          ? <p className="field__hint" role="status">La fuente no permite cargar la foto en este momento. Puedes abrir el reportaje original.</p>
          : <img className="source-media__image" src={image} alt={media.label} referrerPolicy="no-referrer" onError={() => setImageFailed(true)} />)}
      </>}
      {preview && (
        <>
          <button className="button button--secondary source-media__toggle" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Ocultar vista previa' : preview.action}
          </button>
          {open && <iframe className={`source-media__frame source-media__frame--${preview.kind}`} src={preview.url}
            title={media.label} allow={preview.kind === 'video' ? 'encrypted-media; picture-in-picture; fullscreen' : undefined}
            allowFullScreen={preview.kind === 'video'} />}
        </>
      )}
    </li>
  )
}

export function SourceMedia({ links, inline = false }: { links?: readonly SourceMediaLink[]; inline?: boolean }) {
  if (!links?.length) return null

  return (
    <div className="source-media">
      <p className="source-media__title">Fotos, videos y publicaciones</p>
      <ul className="source-media__items" aria-label="Material de las fuentes">
        {links.map(media => <MediaItem key={media.url} media={media} inline={inline} />)}
      </ul>
    </div>
  )
}
