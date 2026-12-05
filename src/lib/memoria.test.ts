import { describe, expect, it } from 'vitest'
import { gapIndices, hangmanWord, hintLetter, isCorrect, isCorrectWithHint, isSolved, lettersIn, memoriaNext, revealNext, splitWord, words } from './memoria'

const verse = '[1] In the beginning God created the heavens and the earth.'

describe('state machines', () => {
  it('walks read -> gaps -> done and can go back to read', () => {
    expect(memoriaNext('read', 'gaps')).toBe('gaps')
    expect(memoriaNext('read', 'letters')).toBe('letters')
    expect(memoriaNext('gaps', 'finish')).toBe('done')
    expect(memoriaNext('letters', 'finish')).toBe('done')
    expect(memoriaNext('done', 'back')).toBe('read')
    expect(memoriaNext('read', 'finish')).toBe('read')
  })
  it('reveal flow still works', () => {
    expect(revealNext('read', 'cover')).toBe('covered')
    expect(revealNext('covered', 'reveal')).toBe('revealed')
    expect(revealNext('revealed', 'tryAgain')).toBe('read')
  })
})

describe('hangman', () => {
  it('hides unguessed letters and keeps punctuation', () => {
    expect(hangmanWord('earth.', new Set())).toBe('_____.')
    expect(hangmanWord('earth.', new Set(['e', 't']))).toBe('e__t_.')
    expect(hangmanWord('[1]', new Set())).toBe('[1]')
  })
  it('lists distinct letters, detects solved, and gives hints in order', () => {
    const l = lettersIn(verse)
    expect(l[0]).toBe('i')
    expect(new Set(l).size).toBe(l.length)
    expect(isSolved(verse, new Set(l))).toBe(true)
    expect(isSolved(verse, new Set(l.slice(1)))).toBe(false)
    expect(hintLetter(verse, new Set(['i']))).toBe('n')
  })
})

describe('gaps', () => {
  const ws = words(verse)
  const at = (set: Set<number>) => [...set].sort((a, b) => a - b).map((i) => ws[i].replace(/[^a-zA-Z]/g, ''))
  it('phase 1 blanks the key words, phase 2 adds more, phase 3 blanks every word', () => {
    expect(at(gapIndices(ws, 1))).toEqual(['beginning', 'created', 'heavens', 'earth'])
    const p1 = gapIndices(ws, 1), p2 = gapIndices(ws, 2), p3 = gapIndices(ws, 3)
    expect(p2.size).toBeGreaterThan(p1.size)
    for (const i of p1) expect(p2.has(i)).toBe(true)
    expect(p3.size).toBe(ws.length - 1) // every word except the verse number
    expect(p3.has(0)).toBe(false)
  })
  it('checks answers ignoring case, punctuation and apostrophe style', () => {
    expect(isCorrect('Earth', 'earth.')).toBe(true)
    expect(isCorrect(' earth ', 'earth')).toBe(true)
    expect(isCorrect('earht', 'earth')).toBe(false)
    expect(isCorrect('', 'earth')).toBe(false)
    expect(isCorrect("God's", 'God’s')).toBe(true)
  })
  it('accepts the rest of the word or the whole word when the first letter is shown', () => {
    expect(isCorrectWithHint('arth', 'earth.')).toBe(true)
    expect(isCorrectWithHint('arth', 'Earth.')).toBe(true)
    expect(isCorrectWithHint('earth', 'earth')).toBe(true)
    expect(isCorrectWithHint('art', 'earth')).toBe(false)
    expect(isCorrectWithHint('', 'earth')).toBe(false)
  })
  it('splits punctuation off the typed part', () => {
    expect(splitWord('earth.')).toEqual({ lead: '', body: 'earth', trail: '.' })
    expect(splitWord('“In')).toEqual({ lead: '“', body: 'In', trail: '' })
  })
})
