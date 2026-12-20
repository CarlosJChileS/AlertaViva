import { collectRiskArchive } from '../src/integrations/official/riskArchive.mjs'

export async function GET() {
  try {
    const archive = await collectRiskArchive()
    return Response.json({ ...archive, consultedAt: Date.now() }, {
      headers: { 'Cache-Control': `public, max-age=0, s-maxage=${archive.partial ? 300 : 3600}, stale-while-revalidate=300` },
    })
  } catch {
    return Response.json({ error: 'No se pudo consultar el archivo oficial.' }, { status: 502 })
  }
}
