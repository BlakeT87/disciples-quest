import { useEffect, useState } from 'react'
import { Citation } from './Citation'
import { loadPassage, reportFums, type Passage } from './lib/scripture'
import { memoriaNext, type MemoriaState } from './lib/memoria'

const btn = 'heading rounded-xl px-4 py-3 text-lg'
const primary = { background: 'var(--cream)', color: 'var(--navy)' }
const secondary = { border: '1px solid var(--border)', color: 'var(--text)' }

export function Memoria({ verseRef, onDone }: { verseRef: string; onDone: () => void }) {
  const [verse, setVerse] = useState<Passage | null | undefined>(undefined)
  const [state, setState] = useState<MemoriaState>('read')

  useEffect(() => {
    loadPassage(verseRef).then((p) => {
      setVerse(p)
      if (p) reportFums(p)
    })
  }, [verseRef])

  if (verse === undefined) return <p className="reader">Loading…</p>
  if (verse === null)
    return (
      <>
        <p className="reader">This verse needs a connection to refresh. Please reconnect briefly and try again.</p>
        <button className={`${btn} mt-auto`} style={primary} onClick={onDone}>Continue</button>
      </>
    )

  return (
    <>
      <div className="flex flex-col gap-4">
        {state === 'covered' ? (
          <p className="reader" style={{ color: 'var(--muted)' }}>
            Say it aloud or write it from memory. Take your time, then reveal it.
          </p>
        ) : (
          <>
            <p className="reader whitespace-pre-line">{`${verse.reference}\n${verse.content.trim()}`}</p>
            <Citation copyright={verse.copyright} />
          </>
        )}
      </div>
      <div className="mt-auto flex flex-col gap-3">
        {state === 'read' && (
          <button className={btn} style={primary} onClick={() => setState(memoriaNext(state, 'cover'))}>
            Cover it and recall
          </button>
        )}
        {state === 'covered' && (
          <button className={btn} style={primary} onClick={() => setState(memoriaNext(state, 'reveal'))}>
            Reveal the verse
          </button>
        )}
        {state === 'revealed' && (
          <>
            <button className={btn} style={primary} onClick={onDone}>I had it, continue</button>
            <button className={btn} style={secondary} onClick={() => setState(memoriaNext(state, 'tryAgain'))}>
              I’ll try again
            </button>
          </>
        )}
        {state === 'read' && (
          <button className={btn} style={secondary} onClick={onDone}>Skip for today</button>
        )}
      </div>
    </>
  )
}
