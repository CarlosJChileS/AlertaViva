import { useEffect, useState } from 'react'
import { categoryLabel } from '@/components/ui/CategoryLabel'
import { listNeeds, subscribeNeeds } from '@/lib/alertaviva'
import type { ManabiNewsItem } from '@/integrations/news/manabi'
import { aidSupplyLabels, type AidSupply } from '@/integrations/official/aidConnections'

const quantityFormat = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 2 })

export function usePendingAid() {
  const [items, setItems] = useState<readonly ManabiNewsItem[]>([])
  const [unavailable, setUnavailable] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    let requestNumber = 0

    async function load() {
      const current = ++requestNumber
      try {
        const needs = await listNeeds()
        if (!active || current !== requestNumber) return
        setItems(needs.flatMap<ManabiNewsItem>(need => {
          if (need.status !== 'open' || need.delivered_quantity >= need.quantity ||
            !Number.isFinite(need.latitude) || !Number.isFinite(need.longitude)) return []
          const location = [need.city, need.region].filter(Boolean).join(', ') || 'Ubicación aproximada'
          const inManabi = need.region?.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase() === 'manabi'
          const progress = need.delivered_quantity === 0
            ? 'Sin entregas registradas en AlertaViva.'
            : `Entregas registradas en AlertaViva: ${quantityFormat.format(need.delivered_quantity)} de ${quantityFormat.format(need.quantity)} ${need.unit}.`
          return [{
            id: `ayuda-${need.id}`,
            origin: 'request',
            category: 'aidGap',
            title: `${categoryLabel(need.category, 'need')} · ${location}${need.is_demo ? ' (demostración)' : ''}`,
            summary: `Solicitud comunitaria de ${quantityFormat.format(need.quantity)} ${need.unit}. ${progress}`,
            canton: location,
            province: need.region ?? '',
            latitude: need.latitude,
            longitude: need.longitude,
            eventDate: need.created_at,
            publishedAt: need.updated_at,
            requestedSupplies: inManabi && !need.is_demo && need.category !== 'animal_aid' && Object.hasOwn(aidSupplyLabels, need.category)
              ? [need.category as AidSupply] : undefined,
            aidCanton: need.city?.trim().toLowerCase(),
            sources: [{ label: 'Solicitudes de ayuda en AlertaViva', url: '/ayuda' }],
          }]
        }))
        setUnavailable(false)
      } catch {
        if (!active || current !== requestNumber) return
        setUnavailable(true)
      } finally {
        if (active && current === requestNumber) setLoading(false)
      }
    }

    void load()
    const unsubscribe = subscribeNeeds(load)
    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  return { items, unavailable, loading }
}
