import { listPublishedNews } from '@/lib/newsReview'
import { usePublicSnapshot } from '../usePublicSnapshot'
import type { ManabiNewsItem } from './manabi'

const empty: ManabiNewsItem[] = []

export function usePublishedNews() {
  const { snapshot } = usePublicSnapshot('published-news', listPublishedNews)
  return snapshot?.data ?? empty
}
