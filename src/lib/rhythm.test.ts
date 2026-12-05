import { describe, expect, it } from 'vitest'
import { complete, evaluate, initialProgress, WINDOW_MS } from './rhythm'

const H = 60 * 60 * 1000

describe('rhythm', () => {
  it('pilgrimage never decreases, even after a long gap', () => {
    let p = complete(initialProgress, 0)
    p = complete(p, 30 * H)
    const later = complete(p, 30 * H + 40 * WINDOW_MS)
    expect(later.pilgrimageDays).toBe(3)
    expect(later.rhythm).toBe(1)
  })
  it('absorbs one missed window with a grace day', () => {
    const p = complete(initialProgress, 0)
    const r = evaluate(p, 40 * H)
    expect(r.status).toBe('received-in-grace')
    expect(r.progress.graceDays).toBe(p.graceDays - 1)
  })
  it('refills a grace day only after three consecutive sessions', () => {
    let p = { ...initialProgress, graceDays: 1 }
    p = complete(p, 0)
    p = complete(p, 24 * H)
    expect(p.graceDays).toBe(1)
    p = complete(p, 48 * H)
    expect(p.graceDays).toBe(2)
  })
})
