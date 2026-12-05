// Client passage loader: device cache with the API.Bible 30-day freshness rule, plus FUMS.
export const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

export interface Passage {
  reference: string
  content: string
  copyright: string
  fumsToken: string
}
interface CacheEntry { passage: Passage; fetchedAt: number }

export function isFresh(entry: CacheEntry | null, now: number): entry is CacheEntry {
  return !!entry && now - entry.fetchedAt <= MAX_AGE_MS
}

const key = (ref: string) => `dq-passage:${ref}`
const read = (ref: string): CacheEntry | null => {
  try { return JSON.parse(localStorage.getItem(key(ref)) ?? 'null') } catch { return null }
}

/** Returns the passage, or null if it can't be shown (offline AND cache older than 30 days). */
export async function loadPassage(ref: string, now = Date.now()): Promise<Passage | null> {
  const cached = read(ref)
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}api/passage?ref=${encodeURIComponent(ref)}`)
    if (!res.ok) throw new Error(String(res.status))
    const passage: Passage = await res.json()
    localStorage.setItem(key(ref), JSON.stringify({ passage, fetchedAt: now }))
    return passage
  } catch {
    if (isFresh(cached, now)) return cached.passage
    localStorage.removeItem(key(ref)) // stale content must not remain available (terms §11)
    return null
  }
}

// --- FUMS (required for web apps by API.Bible). Anonymous: token + random device/session ids.
// No user id is ever sent. ASSUMPTION: endpoint shape per API.Bible's FUMS walkthrough; verify
// against https://docs.api.bible before launch.
const rand = () => crypto.randomUUID()
const deviceId = (): string => {
  let id = localStorage.getItem('dq-fums-device')
  if (!id) { id = rand(); localStorage.setItem('dq-fums-device', id) }
  return id
}
const sessionId = rand()

export function reportFums(p: Passage): void {
  if (!p.fumsToken) return
  const qs = new URLSearchParams({ t: p.fumsToken, dId: deviceId(), sId: sessionId })
  fetch(`https://fums.api.bible/f3?${qs}`, { mode: 'no-cors', keepalive: true }).catch(() => {})
}
