import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  listVolunteerGroups, saveVolunteerGroup, setVolunteerGroupOpen, setVolunteerMembership,
  volunteerCategories, type VolunteerGroup, type VolunteerGroupInput,
} from '@/lib/alertaviva'
import { provinces, searchText } from '@/integrations/ecuador'
import { subscribeToRefresh } from '@/integrations/refresh'
import './public-guides.css'

const categories = Object.entries(volunteerCategories)

function ProvinceOptions({ placeholder }: { placeholder: string }) {
  return <>
    <option value="">{placeholder}</option>
    {provinces.map(({ name }) => <option key={name}>{name}</option>)}
  </>
}

function GroupForm({ group, province, busy, onSave, onCancel }: {
  group: VolunteerGroup | null
  province: string
  busy: boolean
  onSave: (input: VolunteerGroupInput, id?: string) => void
  onCancel: () => void
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = (name: string) => String(data.get(name) ?? '').trim()
    onSave({
      name: field('name'), province: field('province'), canton: field('canton'),
      category: field('category') as VolunteerGroupInput['category'],
      activity: field('activity'), schedule: field('schedule') || null, capacity: Number(field('capacity')),
    }, group?.id)
  }

  return <form className="public-guide__card stack" onSubmit={submit}>
    <h2>{group ? 'Editar grupo' : 'Crear grupo de voluntariado'}</h2>
    <p>Describe una tarea concreta. La ficha es pública. Evita incluir teléfonos personales, documentos o direcciones privadas.</p>
    <div className="public-guide__filters">
      <label>Nombre del grupo
        <input className="input" name="name" required minLength={3} maxLength={80} defaultValue={group?.name} />
      </label>
      <label>Provincia del grupo
        <select className="select" name="province" required defaultValue={group?.province ?? province}>
          <ProvinceOptions placeholder="Selecciona una provincia" />
        </select>
      </label>
      <label>Cantón o comunidad
        <input className="input" name="canton" required minLength={2} maxLength={90} defaultValue={group?.canton} />
      </label>
      <label>Tipo de ayuda
        <select className="select" name="category" defaultValue={group?.category ?? 'collection'}>
          {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>Horario o fecha anunciada
        <input className="input" name="schedule" maxLength={120} defaultValue={group?.schedule ?? ''} />
      </label>
      <label>Cupos de voluntariado
        <input className="input" name="capacity" type="number" required min={Math.max(group?.member_count ?? 0, 1)} max={500} defaultValue={group?.capacity ?? 5} />
      </label>
    </div>
    <label className="field">¿Qué tarea necesitan cubrir?
      <textarea className="input" name="activity" rows={3} required minLength={10} maxLength={500} defaultValue={group?.activity}
        placeholder="Qué se hará, qué insumos se necesitan y cómo se coordinará" />
    </label>
    <div className="button-row">
      <button className="button button--primary" type="submit" disabled={busy}>{group ? 'Guardar cambios' : 'Publicar grupo'}</button>
      <button className="button button--secondary" type="button" disabled={busy} onClick={onCancel}>Cancelar</button>
    </div>
  </form>
}

export function VolunteerPage({ signedIn }: { signedIn: boolean }) {
  const [params, setParams] = useSearchParams()
  const province = provinces.find(area => area.name === params.get('provincia'))?.name ?? ''
  const [groups, setGroups] = useState<VolunteerGroup[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [mine, setMine] = useState(false)
  const [form, setForm] = useState<VolunteerGroup | null | undefined>()
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => subscribeToRefresh(() => setRefresh(value => value + 1)), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    void listVolunteerGroups(province).then(result => {
      if (active) setGroups(result)
    }).catch(() => {
      if (active) {
        setGroups([])
        setError('No se pudo cargar el directorio. Intenta de nuevo.')
      }
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [province, refresh])

  async function act(action: () => Promise<void>, message: string, closeForm = false) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      if (closeForm) setForm(undefined)
      setNotice(message)
      setRefresh(value => value + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la acción.')
    } finally {
      setBusy(false)
    }
  }

  const terms = searchText(search).split(/\s+/).filter(Boolean)
  const visible = groups.filter(group => (!mine || group.joined || group.is_owner) &&
    (!category || group.category === category) && terms.every(term => searchText(
      `${group.name} ${group.canton} ${group.province} ${group.activity} ${volunteerCategories[group.category]}`,
    ).includes(term)))

  return (
    <div className="page public-guide">
      <header className="public-guide__hero">
        <h1>Grupos de voluntariado</h1>
        <p>Organiza una tarea o súmate a un grupo que busca apoyo presencial o a distancia.</p>
        <div className="button-row">
          {signedIn
            ? <button className="button button--primary" type="button" onClick={() => setForm(null)}>Crear grupo</button>
            : <Link className="button button--primary" to="/perfil" state={{ returnTo: '/voluntariado' }}>Inicia sesión para crear un grupo o sumarte</Link>}
          <Link className="button button--secondary" to="/ayuda">Ver acopios y solicitudes</Link>
        </div>
      </header>
      {signedIn && form !== undefined && <GroupForm key={form?.id ?? 'new'} group={form} province={province} busy={busy}
        onSave={(input, id) => void act(() => saveVolunteerGroup(input, id), id ? 'Cambios guardados.' : 'Grupo publicado.', true)}
        onCancel={() => setForm(undefined)} />}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <section aria-labelledby="groups-directory">
        <h2 id="groups-directory">Directorio de grupos</h2>
        <p>Convocatorias publicadas por la comunidad. Confirma el lugar y el horario antes de salir.</p>
        <div className="public-guide__filters">
          <label>Buscar grupo o tarea
            <input className="input" type="search" value={search} onChange={event => setSearch(event.target.value)} />
          </label>
          <label>Provincia
            <select className="select" value={province} onChange={event => setParams(event.target.value ? { provincia: event.target.value } : {})}>
              <ProvinceOptions placeholder="Todas las provincias" />
            </select>
          </label>
          <label>Actividad
            <select className="select" value={category} onChange={event => setCategory(event.target.value)}>
              <option value="">Todas las actividades</option>
              {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        {signedIn && <label><input type="checkbox" checked={mine} onChange={event => setMine(event.target.checked)} /> Mis grupos e inscripciones</label>}
        {loading ? <p role="status">Cargando grupos…</p> : visible.length === 0 && !error && <p>Sin grupos para esta búsqueda.</p>}
        {error && !groups.length && <button type="button" className="button button--secondary" onClick={() => setRefresh(value => value + 1)}>Reintentar</button>}
        {!loading && <ul className="public-guide__grid">
          {visible.map(group => (
            <li key={group.id} className="public-guide__card stack">
              <h3>{group.name}</h3>
              <p>{group.canton}, {group.province} · {volunteerCategories[group.category]}</p>
              <p>{group.activity}</p>
              {group.schedule && <p>Horario · {group.schedule}</p>}
              <p><strong>{!group.is_open ? 'Inscripciones cerradas' : group.capacity === group.member_count ? 'Cupos llenos' : `${group.capacity - group.member_count} cupos disponibles`}</strong> · {group.member_count} inscritos</p>
              {group.joined && <p>Ya formas parte del grupo.</p>}
              <div className="public-guide__links">
                {signedIn && group.is_owner ? <>
                  <button className="button button--secondary" type="button" disabled={busy} onClick={() => { setForm(group); window.scrollTo(0, 0) }}>Editar grupo</button>
                  <button className="button button--secondary" type="button" disabled={busy} onClick={() =>
                    void act(() => setVolunteerGroupOpen(group.id, !group.is_open), group.is_open ? 'Inscripciones cerradas.' : 'Inscripciones abiertas.')
                  }>{group.is_open ? 'Cerrar inscripciones' : 'Reabrir inscripciones'}</button>
                </> : signedIn && (group.joined || (group.is_open && group.member_count < group.capacity)) && (
                  <button className="button button--primary" type="button" disabled={busy} onClick={() =>
                    void act(() => setVolunteerMembership(group.id, !group.joined), group.joined ? 'Te retiraste del grupo.' : 'Inscripción registrada.')
                  }>{group.joined ? 'Retirarme' : 'Sumarme al grupo'}</button>
                )}
                <Link to={`/ayuda?${new URLSearchParams({ zona: group.province })}#solicitudes-de-ayuda`}>Ver solicitudes de la zona</Link>
                <Link to={`/ayuda?${new URLSearchParams({ zona: group.province, tipo: 'donation' })}#puntos-de-ayuda`}>Ver acopios de la zona</Link>
              </div>
            </li>
          ))}
        </ul>}
      </section>
      <section aria-labelledby="institutional-volunteering">
        <h2 id="institutional-volunteering">Voluntariado con organizaciones</h2>
        <div className="public-guide__links">
          <a href="https://cruzroja.org.ec/voluntariado/" target="_blank" rel="noreferrer">Cruz Roja Ecuatoriana</a>
          <a href="https://ecuador.techo.org/voluntariado/" target="_blank" rel="noreferrer">TECHO Ecuador</a>
        </div>
      </section>
    </div>
  )
}
