import { describe, expect, it } from 'vitest'
import { isFresh, MAX_AGE_MS } from './scripture'
import { validRef } from '../../netlify/functions/passage-core'

const p = { reference: 'x', content: 'y', copyright: 'z', fumsToken: '' }

describe('30-day freshness', () => {
  it('accepts a 29-day-old cache and rejects 31 days', () => {
    expect(isFresh({ passage: p, fetchedAt: 0 }, MAX_AGE_MS - 1)).toBe(true)
    expect(isFresh({ passage: p, fetchedAt: 0 }, MAX_AGE_MS + 1)).toBe(false)
    expect(isFresh(null, 0)).toBe(false)
  })
})

describe('validRef', () => {
  it('allows a single-chapter passage and blocks bulk requests', () => {
    expect(validRef('JHN.3.16-JHN.3.18')).toBe(true)
    expect(validRef('PHP.2.1-PHP.2.11')).toBe(true)
    expect(validRef('JHN.3.16')).toBe(true)
    expect(validRef('JHN.3.1-JHN.4.5')).toBe(false)
    expect(validRef('GEN.1.1-GEN.1.60')).toBe(false)
    expect(validRef('../../etc')).toBe(false)
  })
})
