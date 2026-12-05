// Validates pilot day files. Malformed files fail; unfinished (draft) days only warn.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'src/content/days'
const VIRTUES = ['Temperance', 'Faithfulness', 'Humility', 'Charity', 'Patience']
const REF = /^([1-3]?[A-Z]{2,3})\.(\d{1,3})\.(\d{1,3})(?:-\1\.\2\.(\d{1,3}))?$/
let errors = 0, drafts = 0, ready = 0
const err = (f, m) => { console.error(`ERROR ${f}: ${m}`); errors++ }

for (const f of readdirSync(DIR).filter((x) => /^day-\d\d\.json$/.test(x)).sort()) {
  let d
  try { d = JSON.parse(readFileSync(join(DIR, f), 'utf8')) } catch { err(f, 'invalid JSON'); continue }
  if (![1, 2, 3, 4, 5, 6].includes(d.act)) err(f, 'act must be 1-6')
  if (d.status !== 'draft' && d.status !== 'ready') err(f, 'status must be draft or ready')
  if (d.passageRef && !REF.test(d.passageRef)) err(f, `bad passageRef "${d.passageRef}"`)
  if (d.memoriaRef && !REF.test(d.memoriaRef)) err(f, `bad memoriaRef "${d.memoriaRef}"`)
  if (d.memoriaRef && d.passageRef && REF.test(d.memoriaRef) && REF.test(d.passageRef)) {
    const p = REF.exec(d.passageRef), m = REF.exec(d.memoriaRef)
    const inside = p[1] === m[1] && p[2] === m[2] && Number(m[3]) >= Number(p[3]) && Number(m[4] ?? m[3]) <= Number(p[4] ?? p[3])
    if (!inside) err(f, 'memoriaRef must be inside the day passage')
  }
  if (d.actio?.virtue && !VIRTUES.includes(d.actio.virtue)) err(f, `unknown virtue "${d.actio.virtue}"`)
  if (d.status === 'ready') {
    ready++
    const need = { passageRef: d.passageRef, 'theoria.text': d.theoria?.text, 'theoria.source': d.theoria?.source,
      memoriaRef: d.memoriaRef, oratio: d.oratio, 'actio.text': d.actio?.text, 'actio.virtue': d.actio?.virtue }
    for (const [k, v] of Object.entries(need)) if (!v || !String(v).trim()) err(f, `ready day is missing ${k}`)
  } else drafts++
}
console.log(`content check: ${ready} ready, ${drafts} draft`)
if (errors) process.exit(1)
