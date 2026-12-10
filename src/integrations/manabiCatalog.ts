import { manabiNews } from './news/manabi'
import { describeRoadTraces } from './news/manabiRoadTraces'
import { manabiMonitoring } from './official/manabiMonitoring'
import { manabiOtherEvents } from './official/manabiOtherEvents'

export const manabiPress = describeRoadTraces(manabiNews)
export const manabiContext = [...manabiMonitoring, ...manabiOtherEvents]
export const manabiCatalog = [...manabiPress, ...manabiContext]
