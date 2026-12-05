// Build gate (design doc §6): fail if user-facing copy contains banned phrases.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const BANNED = [
  'you missed yesterday', "don't lose your streak", 'you are falling behind',
  'we noticed you were away', 'your fire went out', 'crushing it', "you're on fire",
  'awesome job', 'streak master', 'maximize your spiritual roi',
  'unlock your divine potential', 'level up your prayer hustle',
]

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})

let bad = 0
for (const file of walk('src').filter((f) => /\.(tsx?|json|md)$/.test(f) && !f.endsWith('.test.ts'))) {
  const text = readFileSync(file, 'utf8').toLowerCase()
  for (const phrase of BANNED) {
    if (text.includes(phrase)) { console.error(`BANNED "${phrase}" in ${file}`); bad++ }
  }
}
if (bad) process.exit(1)
console.log('lexicon lint: clean')
