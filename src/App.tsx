import { useEffect, useState } from 'react'
import { day1 } from './content/day1'
import { useStore } from './store'
import type { Status } from './lib/rhythm'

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
  const [done, setDone] = useState(false)
  useEffect(refresh, [refresh])

  const body: Record<(typeof STEPS)[number]['key'], string> = {
    lectio: `${day1.passageRef}\n\n${day1.passageText}`,
    theoria: day1.theoria,
    memoria: `${day1.memoriaVerse}\n\n(Interactive recall exercise: coming soon)`,
    oratio: day1.oratio,
    actio: day1.actio,
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 p-5">
      <header>
        <h1 className="text-2xl font-semibold">Disciple’s Quest</h1>
        <p className="mt-1 text-sm opacity-70">{MESSAGE[status]}</p>
        <p className="mt-2 text-sm">
          {progress.pilgrimageDays} days on the Pilgrim Road · Rhythm {progress.rhythm} · Grace {progress.graceDays}
        </p>
      </header>

      {done ? (
        <section className="reader">
          <p>Today’s journey is complete. Go in peace.</p>
        </section>
      ) : (
        <section className="flex flex-1 flex-col gap-4">
          <p className="text-xs uppercase tracking-wide opacity-60">
            {step + 1} / {STEPS.length} · {STEPS[step].title} — {STEPS[step].hint}
          </p>
          <article className="reader whitespace-pre-line">{body[STEPS[step].key]}</article>
          <button
            className="mt-auto rounded-xl bg-stone-800 px-4 py-3 text-white"
            onClick={() => {
              if (step < STEPS.length - 1) setStep(step + 1)
              else { completeToday(); setDone(true) }
            }}
          >
            {step < STEPS.length - 1 ? 'Continue' : 'Complete today’s journey'}
          </button>
        </section>
      )}
    </main>
  )
}
