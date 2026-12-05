// Memory exercises. Pure helpers so the logic is testable.
export type MemoriaState = 'read' | 'study' | 'recall' | 'done'
export type MemoriaAction = 'study' | 'recall' | 'finish' | 'back'

export function memoriaNext(s: MemoriaState, a: MemoriaAction): MemoriaState {
  if (s === 'read' && a === 'study') return 'study'
  if (s === 'study' && a === 'recall') return 'recall'
  if ((s === 'recall' || s === 'study') && a === 'finish') return 'done'
  if ((s === 'done' || s === 'recall') && a === 'back') return 'study'
  return s
}

// Unaltered reveal exercise (used when ALLOW_TEXT_EXERCISES is false).
export type RevealState = 'read' | 'covered' | 'revealed'
export type RevealAction = 'cover' | 'reveal' | 'tryAgain'
export function revealNext(s: RevealState, a: RevealAction): RevealState {
  if (s === 'read' && a === 'cover') return 'covered'
  if (s === 'covered' && a === 'reveal') return 'revealed'
  if (s === 'revealed' && a === 'tryAgain') return 'read'
  return s
}

const LETTER = /\p{L}/u
const isLetter = (ch: string) => LETTER.test(ch)

/** Words of the verse. Verse-number tokens like "[1]" are kept intact and never hidden. */
export const words = (text: string): string[] => text.trim().split(/\s+/).filter(Boolean)
export const isVerseNumber = (w: string) => /^\[\d+\]$/.test(w)

/** "In the beginning" -> "I t b" (punctuation kept). */
export function firstLetterWord(w: string): string {
  if (isVerseNumber(w)) return w
  let seen = false
  return [...w].map((ch) => {
    if (!isLetter(ch)) return ch
    if (!seen) { seen = true; return ch }
    return ''
  }).join('')
}

/** Hangman view of one word: unguessed letters become "_". */
export function hangmanWord(w: string, guessed: ReadonlySet<string>): string {
  if (isVerseNumber(w)) return w
  return [...w].map((ch) => (isLetter(ch) && !guessed.has(ch.toLowerCase()) ? '_' : ch)).join('')
}

/** Distinct letters in the verse, lower-case, in order of first appearance. */
export function lettersIn(text: string): string[] {
  const out: string[] = []
  for (const w of words(text)) {
    if (isVerseNumber(w)) continue
    for (const ch of w) {
      const c = ch.toLowerCase()
      if (isLetter(ch) && !out.includes(c)) out.push(c)
    }
  }
  return out
}

export const isSolved = (text: string, guessed: ReadonlySet<string>) =>
  lettersIn(text).every((l) => guessed.has(l))

/** Next letter a hint would reveal (first unguessed letter in reading order). */
export const hintLetter = (text: string, guessed: ReadonlySet<string>) =>
  lettersIn(text).find((l) => !guessed.has(l))
