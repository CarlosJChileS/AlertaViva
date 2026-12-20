import { writeFile } from 'node:fs/promises'
import { collectRiskArchive } from '../src/integrations/official/riskArchive.mjs'

const { documents, partial, ...index } = await collectRiskArchive()
if (partial) throw new Error('El respaldo solo se reemplaza si responden todas las fuentes.')
const records = documents.map(record => JSON.stringify(record)).join(',\n')
await writeFile(new URL('../src/integrations/official/riskDocuments.json', import.meta.url),
  `${JSON.stringify(index).slice(0, -1)},"documents":[\n${records}\n]}\n`)
console.log('PDF únicos:', documents.length, '· Series históricas:', index.series.length)
