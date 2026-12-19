import type { ManabiNewsItem } from './manabi'

export function isAidNews(item: Pick<ManabiNewsItem, 'category' | 'needs' | 'aidReceived'>) {
  return item.category === 'aidGap' || Boolean(item.needs?.length || item.aidReceived?.length)
}
