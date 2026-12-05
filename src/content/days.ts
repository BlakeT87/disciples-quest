// Pilot content: one JSON file per day (src/content/days/day-NN.json).
// Theology fields are written by the owner from his own study, never by Claude.
// Passage text is never stored here: only the API.Bible reference.
export const VIRTUES = ['Temperance', 'Faithfulness', 'Humility', 'Charity', 'Patience'] as const
export type Virtue = (typeof VIRTUES)[number]

export interface DayContent {
  day: number
  act: 1 | 2 | 3 | 4 | 5 | 6 // campaign Act from the design doc §9
  status: 'draft' | 'ready'
  passageRef: string
  theoria: { text: string; source: string }
  memoriaRef: string // API.Bible reference for one verse inside the day's passage, e.g. GEN.1.1
  oratio: string
  actio: { text: string; virtue: Virtue | '' }
}

const modules = import.meta.glob<DayContent>('./days/day-*.json', { eager: true, import: 'default' })

export const DAYS: DayContent[] = Object.values(modules).sort((a, b) => a.day - b.day)
export const PILOT_LENGTH = DAYS.length

export function isReady(d: DayContent | undefined): d is DayContent {
  return !!d && d.status === 'ready'
}
