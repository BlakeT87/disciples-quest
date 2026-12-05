import { describe, expect, it } from 'vitest'
import { firstLetterWord, hangmanWord, hintLetter, isSolved, lettersIn, memoriaNext, revealNext } from './memoria'

const verse = '[1] In the beginning God created the heavens and the earth.'

describe('state machines', () => {
  it('walks read -> study -> recall -> done and can go back to study', () => {
    expect(memoriaNext('read', 'study')).toBe('study')
    expect(memoriaNext('study', 'recall')).toBe('recall')
    expect(memoriaNext('recall', 'finish')).toBe('done')
    expect(memoriaNext('done', 'back')).toBe('study')
    expect(memoriaNext('read', 'finish')).toBe('read')
  })
  it('reveal flow still works', () => {
    expect(revealNext('read', 'cover')).toBe('covered')
    expect(revealNext('covered', 'reveal')).toBe('revealed')
    expect(revealNext('revealed', 'tryAgain')).toBe('read')
  })
})

describe('first letters', () => {
  it('keeps verse numbers and punctuation', () => {
    expect(firstLetterWord('[1]')).toBe('[1]')
    expect(firstLetterWord('earth.')).toBe('e.')
    expect(firstLetterWord('“In')).toBe('“I')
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
