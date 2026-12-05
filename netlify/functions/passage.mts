import type { Config } from '@netlify/functions'
import { fetchPassage, validRef } from './passage-core.ts'
import { DAYS } from '../../src/content/days.ts'

// Only the pilot days' passages can be fetched, so a scraper cannot spend API calls on arbitrary verses.
const ALLOWED = new Set(DAYS.flatMap((d) => [d.passageRef, d.memoriaRef]))

export default async (req: Request) => {
  const ref = new URL(req.url).searchParams.get('ref') ?? ''
  if (!validRef(ref) || !ALLOWED.has(ref)) return new Response('bad ref', { status: 400 })
  try {
    const body = await fetchPassage(ref, (process.env.API_Bible_Disciples_Quest ?? process.env.API_BIBLE_KEY ?? ''))
    return Response.json(body, { headers: { 'cache-control': 'private, max-age=3600' } })
  } catch {
    return new Response('upstream error', { status: 502 })
  }
}

export const config: Config = { path: '/disciples-quest/api/passage' }
