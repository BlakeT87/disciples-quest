// Reveal-based memory exercise. The verse is never altered: it is shown intact,
// then withheld entirely (not rendered) while the pilgrim recalls it, then shown intact again.
export type MemoriaState = 'read' | 'covered' | 'revealed'
export type MemoriaAction = 'cover' | 'reveal' | 'tryAgain'

export function memoriaNext(s: MemoriaState, a: MemoriaAction): MemoriaState {
  if (s === 'read' && a === 'cover') return 'covered'
  if (s === 'covered' && a === 'reveal') return 'revealed'
  if (s === 'revealed' && a === 'tryAgain') return 'read'
  return s
}
