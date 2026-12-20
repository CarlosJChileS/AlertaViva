import { manabiNews } from './news/manabi'
import { ecuadorNews } from './news/ecuadorNews'
import { describeRoadTraces } from './news/manabiRoadTraces'
import { manabiMonitoring } from './official/manabiMonitoring'
import { manabiOtherEvents } from './official/manabiOtherEvents'
import { manabiCommunityAid } from './official/manabiCommunityAid'
import { mantaSectorAid } from './official/mantaSectorAid'

export const manabiPress = describeRoadTraces([...manabiNews, ...ecuadorNews])
export const manabiContext = [...mantaSectorAid, ...manabiMonitoring, ...manabiCommunityAid, ...manabiOtherEvents]
export const manabiCatalog = [...manabiPress, ...manabiContext]
