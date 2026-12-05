// Memory exercises. Pure helpers so the logic is testable.
// read -> gaps (3 typed fill-in rounds; the last shows first letters) -> done.
// 'letters' is an optional hangman extra reached from the read screen.
export type MemoriaState = 'read' | 'gaps' | 'letters' | 'done'
export type MemoriaAction = 'gaps' | 'letters' | 'finish' | 'back'

export function memoriaNext(s: MemoriaState, a: MemoriaAction): MemoriaState {
  if (s === 'read' && a === 'gaps') return 'gaps'
  if (s === 'read' && a === 'letters') return 'letters'
  if ((s === 'gaps' || s === 'letters') && a === 'finish') return 'done'
  if ((s === 'done' || s === 'gaps' || s === 'letters') && a === 'back') return 'read'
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

export type GapPhase = 1 | 2 | 3
/** Round 1 blanks ~40% of words, round 2 ~70%, round 3 all. Each round's blanks include the earlier ones. */
const SHARE: Record<GapPhase, number> = { 1: 0.4, 2: 0.7, 3: 1 }
const STOP = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'as', 'is', 'was', 'be', 'it', 'he', 'she', 'his', 'her', 'who', 'that', 'this', 'from', 'so', 'not'])

const core = (w: string) => w.replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']/gu, '')

/** Which word positions become blanks in a round: longest content words first, stop words last. */
export function gapIndices(ws: string[], phase: GapPhase): Set<number> {
  const cand = ws.map((w, i) => ({ i, w: core(w).toLowerCase() })).filter((x) => x.w && !isVerseNumber(ws[x.i]))
  if (phase === 3) return new Set(cand.map((x) => x.i))
  const ranked = [...cand].sort((a, b) => {
    const sa = STOP.has(a.w) ? 0 : 1, sb = STOP.has(b.w) ? 0 : 1
    return sb - sa || b.w.length - a.w.length || a.i - b.i
  })
  const k = Math.max(1, Math.ceil(cand.length * SHARE[phase]))
  return new Set(ranked.slice(0, k).map((x) => x.i))
}

/** Split "earth." into punctuation + core letters, so only the letters are typed. */
export function splitWord(w: string): { lead: string; body: string; trail: string } {
  const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su.exec(w)!
  return { lead: m[1], body: m[2], trail: m[3] }
}

/** Typed answer matches ignoring case, punctuation and curly vs straight apostrophes. */
export const isCorrect = (typed: string, expected: string) =>
  core(typed).toLowerCase() === core(expected).toLowerCase() && core(expected) !== ''

/** With the first letter shown as a hint, accept either the rest of the word or the whole word. */
export const isCorrectWithHint = (typed: string, expected: string) => {
  const first = [...core(expected)][0] ?? ''
  return isCorrect(typed, expected) || isCorrect(first + typed.trim(), expected)
}
