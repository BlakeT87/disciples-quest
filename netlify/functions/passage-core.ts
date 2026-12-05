// Server-side passage fetch. The API.Bible key lives only here (terms: never expose the key).
export const CSB_ID = 'a556c5305ee15c3f-01'

// One passage within one chapter, e.g. JHN.3.16-JHN.3.18 or JHN.3.16. Max 25 verses:
// the terms forbid bulk extraction, so this endpoint serves one day's passage at a time.
const REF = /^([1-3]?[A-Z]{2,3})\.(\d{1,3})\.(\d{1,3})(?:-\1\.\2\.(\d{1,3}))?$/

export function validRef(ref: string): boolean {
  const m = REF.exec(ref)
  if (!m) return false
  const start = Number(m[3])
  const end = m[4] ? Number(m[4]) : start
  return end >= start && end - start < 25
}

export interface PassagePayload {
  reference: string
  content: string
  copyright: string
  fumsToken: string
}

export async function fetchPassage(ref: string, apiKey: string, f: typeof fetch = fetch): Promise<PassagePayload> {
  if (!validRef(ref)) throw new Error('invalid passage reference')
  const qs = 'content-type=text&include-notes=false&include-titles=false&include-verse-numbers=true&include-verse-spans=false'
  const res = await f(`https://api.scripture.api.bible/v1/bibles/${CSB_ID}/passages/${ref}?${qs}`, {
    headers: { 'api-key': apiKey },
  })
  if (!res.ok) throw new Error(`upstream ${res.status}`)
  const json = await res.json()
  // Text is passed through unmodified (terms: no modification of content).
  return {
    reference: json.data.reference,
    content: json.data.content,
    copyright: json.data.copyright,
    fumsToken: json.meta?.fumsToken ?? '',
  }
}
