import { manabiNews } from './news/manabi'
import { ecuadorNews } from './news/ecuadorNews'
import { describeRoadTraces } from './news/manabiRoadTraces'
import { manabiMonitoring } from './official/manabiMonitoring'
import { manabiOtherEvents } from './official/manabiOtherEvents'
import { manabiCommunityAid } from './official/manabiCommunityAid'

export const manabiPress = describeRoadTraces([...manabiNews, ...ecuadorNews])
export const manabiContext = [...manabiMonitoring, ...manabiCommunityAid, ...manabiOtherEvents]
export const manabiCatalog = [...manabiPress, ...manabiContext]
