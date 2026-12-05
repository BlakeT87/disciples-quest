// Dual-metric engine (design doc §6): Current Rhythm (resettable, grace-protected)
// + Lifetime Pilgrimage (never resets). Pure functions so they are easy to test.

export const WINDOW_MS = 36 * 60 * 60 * 1000
export const MAX_GRACE = 3 // ASSUMPTION: doc doesn't cap stored Grace Days; confirm.
export const REFILL_AFTER = 3 // consecutive active days to regain one Grace Day

export interface Progress {
  pilgrimageDays: number // lifetime completed sessions, never decreases
  rhythm: number // current cadence, may reset
  graceDays: number
  consecutiveActive: number
  lastCompletedAt: number | null // ms epoch
}

export const initialProgress: Progress = {
  pilgrimageDays: 0,
  rhythm: 0,
  graceDays: MAX_GRACE,
  consecutiveActive: 0,
  lastCompletedAt: null,
}

export type Status = 'fresh' | 'in-rhythm' | 'received-in-grace' | 'rhythm-resting'

/** Evaluate gaps since the last session without mutating anything. */
export function evaluate(p: Progress, now: number): { progress: Progress; status: Status } {
  if (p.lastCompletedAt === null) return { progress: p, status: 'fresh' }
  const gap = now - p.lastCompletedAt
  if (gap <= WINDOW_MS) return { progress: p, status: 'in-rhythm' }
  // Each additional 36h window beyond the first is one missed window.
  const missed = Math.floor(gap / WINDOW_MS)
  if (p.graceDays >= missed) {
    return {
      progress: { ...p, graceDays: p.graceDays - missed, consecutiveActive: 0 },
      status: 'received-in-grace',
    }
  }
  return {
    progress: { ...p, rhythm: 0, graceDays: 0, consecutiveActive: 0 },
    status: 'rhythm-resting',
  }
}

/** Record a completed daily session. Pilgrimage always advances. */
export function complete(p: Progress, now: number): Progress {
  const { progress } = evaluate(p, now)
  const consecutive = progress.consecutiveActive + 1
  const refill = consecutive >= REFILL_AFTER
  return {
    pilgrimageDays: progress.pilgrimageDays + 1,
    rhythm: progress.rhythm + 1,
    graceDays: refill ? Math.min(MAX_GRACE, progress.graceDays + 1) : progress.graceDays,
    consecutiveActive: refill ? 0 : consecutive,
    lastCompletedAt: now,
  }
}

/** True if both timestamps fall on the same local calendar day. */
export function isSameLocalDay(a: number, b: number): boolean {
  const x = new Date(a), y = new Date(b)
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate()
}
