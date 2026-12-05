import { describe, expect, it } from 'vitest'
import { memoriaNext } from './memoria'

describe('memoriaNext', () => {
  it('walks read -> covered -> revealed and can try again', () => {
    expect(memoriaNext('read', 'cover')).toBe('covered')
    expect(memoriaNext('covered', 'reveal')).toBe('revealed')
    expect(memoriaNext('revealed', 'tryAgain')).toBe('read')
  })
  it('ignores actions that do not apply', () => {
    expect(memoriaNext('read', 'reveal')).toBe('read')
    expect(memoriaNext('covered', 'cover')).toBe('covered')
  })
})
