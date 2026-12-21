import { useMemo } from 'react'
import type { ManabiNewsItem } from '../news/manabi'
import { usePublicSnapshot } from '../usePublicSnapshot'
import type { AidSupply } from './aidConnections'

const source = { label: 'Ayuda Manta · reporte comunitario', url: 'https://ayuda-manta.vercel.app/' }
const ecuadorDate = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Guayaquil' })
const supplies: Record<string, AidSupply> = { Comida: 'food', Agua: 'water', Colchones: 'mattresses', Ropa: 'clothing' }
const empty: readonly ManabiNewsItem[] = []

type Sector = {
  id: string
  latitude: number
  longitude: number
  reportedAt: string
  needs: string[]
  received: string[]
}
type Snapshot = { checkedAt: number; sectors: Sector[]; limited: boolean }

async function loadSectors(signal: AbortSignal): Promise<Snapshot> {
  const response = await fetch('/api/ayuda-manta', { signal })
  if (!response.ok) throw new Error('No se pudo consultar Ayuda Manta.')
  return response.json()
}

export function useAyudaManta() {
  const result = usePublicSnapshot('ayuda-manta', loadSectors)
  const items = useMemo<readonly ManabiNewsItem[]>(() => result.snapshot?.data.sectors.map(sector => {
    const date = ecuadorDate.format(new Date(sector.reportedAt))
    return {
      id: `ayuda-manta-sector-${sector.id}`,
      title: sector.needs.length ? 'Ayuda Manta · pedidos de un sector' : 'Ayuda Manta · entrega reportada',
      summary: 'Aviso comunitario. El punto representa un área aproximada de unos 220 metros. Confirma qué sigue haciendo falta antes de coordinar una entrega.',
      category: sector.needs.length ? 'aidGap' : 'other',
      origin: 'community',
      canton: 'Manta · sector aproximado',
      province: 'Manabí',
      latitude: sector.latitude,
      longitude: sector.longitude,
      eventDate: date,
      publishedAt: sector.reportedAt,
      needs: sector.needs,
      requestedSupplies: sector.needs.flatMap(name => supplies[name] ?? []),
      aidReceived: sector.received.length ? [{ date, detail: sector.received.join(', '), source }] : undefined,
      sources: [source],
    }
  }) ?? empty, [result.snapshot])
  return { ...result, items }
}
