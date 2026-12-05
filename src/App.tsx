import { useEffect, useState } from 'react'
import { DAYS, PILOT_LENGTH, isReady } from './content/days'
import { useStore } from './store'
import { isSameLocalDay, type Status } from './lib/rhythm'
import { loadPassage, reportFums, type Passage } from './lib/scripture'

const STEPS = [
  { key: 'lectio', title: 'Lectio', hint: 'Read' },
  { key: 'theoria', title: 'Theoria', hint: 'See God’s character' },
  { key: 'memoria', title: 'Memoria', hint: 'Carry this with you' },
  { key: 'oratio', title: 'Oratio', hint: 'Pray this' },
  { key: 'actio', title: 'Actio', hint: 'Live it today' },
] as const

const MESSAGE: Record<Status, string> = {
  fresh: 'Welcome, pilgrim.',
  'in-rhythm': 'Walking in rhythm.',
  'received-in-grace': 'Your rhythm is preserved. Yesterday was received in grace; your journey continues.',
  'rhythm-resting': 'Your rhythm is resting. Your journey is not. Begin again today.',
}

export default function App() {
  const { progress, status, refresh, completeToday } = useStore()
  const [step, setStep] = useState(0)
  useEffect(refresh, [refresh])

  const doneToday = progress.lastCompletedAt !== null && isSameLocalDay(progress.lastCompletedAt, Date.now())
  const dayIndex = progress.pilgrimageDays // next day to read (0-based) when not done today
  const day = DAYS[dayIndex]
  const pilotComplete = dayIndex >= PILOT_LENGTH
  const showDay = !doneToday && !pilotComplete && isReady(day)

  const [passage, setPassage] = useState<Passage | null | undefined>(undefined)
  const ref = showDay ? day.passageRef : null
  useEffect(() => {
    if (!ref) return
    setPassage(undefined)
    loadPassage(ref).then((p) => {
      setPassage(p)
      if (p) reportFums(p) // anonymous usage ping required by API.Bible; never includes journal data
    })
  }, [ref])

  let body: Record<(typeof STEPS)[number]['key'], string> | null = null
  if (showDay) {
    body = {
      lectio:
        passage === undefined
          ? 'Loading…'
          : passage === null
            ? 'This passage needs a connection to refresh. Please reconnect briefly and try again.'
            : `${passage.reference}\n${passage.content.trim()}`,
      theoria: `${day.theoria.text}\n\n— ${day.theoria.source}`,
      memoria: `${day.memoriaVerse}\n\n(Interactive recall exercise: coming soon)`,
      oratio: day.oratio,
      actio: `${day.actio.text}\n\nVirtue practiced: ${day.actio.virtue}`,
    }
  }

  let message: string | null = null
  if (doneToday) message = pilotComplete && progress.pilgrimageDays >= PILOT_LENGTH
    ? `Today’s journey is complete. You have walked all ${PILOT_LENGTH} days of this first path. Go in peace.`
    : 'Today’s journey is complete. Go in peace. Tomorrow’s reading will be here when you return.'
  else if (pilotComplete) message = `You have walked all ${PILOT_LENGTH} days of this first path. More is being prepared.`
  else if (!isReady(day)) message = `Day ${dayIndex + 1} is still being prepared. Check back soon.`

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 p-5">
      <header>
        <h1 className="text-3xl">Disciple’s Quest</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>{MESSAGE[status]}</p>
        <p className="mt-2 text-sm">
          {progress.pilgrimageDays} {progress.pilgrimageDays === 1 ? 'day' : 'days'} on the Pilgrim Road · Rhythm {progress.rhythm} · Grace {progress.graceDays}
        </p>
      </header>

      {message || !body ? (
        <section className="reader">
          <p>{message}</p>
        </section>
      ) : (
        <section className="flex flex-1 flex-col gap-4">
          <p className="heading text-xs uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
            Day {day.day} · {step + 1} / {STEPS.length} · {STEPS[step].title} — {STEPS[step].hint}
          </p>
          <article className="reader whitespace-pre-line">{body[STEPS[step].key]}</article>
          {STEPS[step].key === 'lectio' && passage && (
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              Scripture quotations marked (CSB) are taken from the Christian Standard Bible®, {passage.copyright}.
              Used by permission. All rights reserved. Christian Standard Bible® and CSB® are federally registered
              trademarks of Holman Bible Publishers. Scripture via{' '}
              <a className="underline" href="https://api.bible" target="_blank" rel="noreferrer">API.Bible</a>.
            </p>
          )}
          <button
            className="heading mt-auto rounded-xl px-4 py-3 text-lg"
            style={{ background: 'var(--cream)', color: 'var(--navy)' }}
            onClick={() => {
              if (step < STEPS.length - 1) setStep(step + 1)
              else { completeToday(); setStep(0) }
            }}
          >
            {step < STEPS.length - 1 ? 'Continue' : 'Complete today’s journey'}
          </button>
        </section>
      )}
    </main>
  )
}
