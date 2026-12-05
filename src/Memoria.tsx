import { useEffect, useMemo, useState } from 'react'
import { Citation } from './Citation'
import { ALLOW_TEXT_EXERCISES } from './lib/flags'
import {
  firstLetterWord, hangmanWord, hintLetter, isSolved, isVerseNumber, lettersIn, memoriaNext, revealNext, words,
  type MemoriaState, type RevealState,
} from './lib/memoria'
import { loadPassage, reportFums, type Passage } from './lib/scripture'

const btn = 'heading rounded-xl px-4 py-3 text-lg'
const primary = { background: 'var(--cream)', color: 'var(--navy)' }
const secondary = { border: '1px solid var(--border)', color: 'var(--text)' }
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('')

export function Memoria({ verseRef, onDone }: { verseRef: string; onDone: () => void }) {
  const [verse, setVerse] = useState<Passage | null | undefined>(undefined)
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
  return ALLOW_TEXT_EXERCISES ? <StudyAndRecall verse={verse} onDone={onDone} /> : <Reveal verse={verse} onDone={onDone} />
}

function Intact({ verse, showRef = true }: { verse: Passage; showRef?: boolean }) {
  return (
    <>
      <p className="reader whitespace-pre-line">{showRef ? `${verse.reference}\n${verse.content.trim()}` : verse.content.trim()}</p>
      <Citation copyright={verse.copyright} />
    </>
  )
}

function StudyAndRecall({ verse, onDone }: { verse: Passage; onDone: () => void }) {
  const [state, setState] = useState<MemoriaState>('read')
  const [showFull, setShowFull] = useState(false)
  const [tapped, setTapped] = useState<Set<number>>(new Set())
  const [guessed, setGuessed] = useState<Set<string>>(new Set())
  const text = verse.content
  const ws = useMemo(() => words(text), [text])
  const letters = useMemo(() => lettersIn(text), [text])
  const solved = isSolved(text, guessed)
  const go = (a: Parameters<typeof memoriaNext>[1]) => setState(memoriaNext(state, a))
  const guess = (l: string) => setGuessed(new Set(guessed).add(l))

  return (
    <>
      <div className="flex flex-col gap-4">
        <p className="heading text-sm" style={{ color: 'var(--muted)' }}>{verse.reference}</p>

        {state === 'read' && <Intact verse={verse} showRef={false} />}

        {state === 'study' && (
          <>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              First letters. Tap a word to see it, or show the whole verse.
            </p>
            {showFull ? (
              <Intact verse={verse} showRef={false} />
            ) : (
              <p className="reader" aria-label="Verse as first letters">
                {ws.map((w, i) => (
                  <button
                    key={i}
                    className="mr-2 inline"
                    style={{ color: tapped.has(i) ? 'var(--accent)' : 'inherit' }}
                    onClick={() => setTapped(new Set(tapped).add(i))}
                  >
                    {isVerseNumber(w) || tapped.has(i) ? w : firstLetterWord(w)}
                  </button>
                ))}
              </p>
            )}
          </>
        )}

        {state === 'recall' && (
          <>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Guess letters to uncover the verse. There is no penalty. Take your time.
            </p>
            <p className="reader" style={{ letterSpacing: '0.12em' }} aria-label="Verse with hidden letters">
              {ws.map((w) => hangmanWord(w, guessed)).join('  ')}
            </p>
            <div className="grid grid-cols-7 gap-2">
              {ALPHABET.map((l) => (
                <button
                  key={l}
                  disabled={guessed.has(l)}
                  className="heading rounded-lg py-2 text-lg uppercase"
                  style={{
                    border: '1px solid var(--border)',
                    opacity: guessed.has(l) ? 0.35 : 1,
                    color: guessed.has(l) && letters.includes(l) ? 'var(--accent)' : 'var(--text)',
                  }}
                  onClick={() => guess(l)}
                >
                  {l}
                </button>
              ))}
            </div>
            <button
              className="text-sm underline self-start"
              onClick={() => { const h = hintLetter(text, guessed); if (h) guess(h) }}
            >
              Give me a letter
            </button>
          </>
        )}

        {state === 'done' && <Intact verse={verse} showRef={false} />}
      </div>

      <div className="mt-auto flex flex-col gap-3">
        {state === 'read' && (
          <>
            <button className={btn} style={primary} onClick={() => go('study')}>Study with first letters</button>
            <button className={btn} style={secondary} onClick={onDone}>Skip for today</button>
          </>
        )}
        {state === 'study' && (
          <>
            <button className={btn} style={primary} onClick={() => go('recall')}>Ready to recall</button>
            <button className={btn} style={secondary} onClick={() => setShowFull(!showFull)}>
              {showFull ? 'Back to first letters' : 'Show the whole verse'}
            </button>
          </>
        )}
        {state === 'recall' && (
          <>
            {solved && (
              <p className="reader" role="status">You have the whole verse.</p>
            )}
            <button className={btn} style={primary} onClick={() => go('finish')}>
              {solved ? 'Continue' : 'Show me the verse'}
            </button>
            <button className={btn} style={secondary} onClick={() => { setGuessed(new Set()); go('back') }}>
              Back to study
            </button>
          </>
        )}
        {state === 'done' && (
          <>
            <button className={btn} style={primary} onClick={onDone}>Continue</button>
            <button className={btn} style={secondary} onClick={() => { setGuessed(new Set()); go('back') }}>
              Study again
            </button>
          </>
        )}
      </div>
    </>
  )
}

// Unaltered fallback: read, cover entirely, reveal intact.
function Reveal({ verse, onDone }: { verse: Passage; onDone: () => void }) {
  const [state, setState] = useState<RevealState>('read')
  return (
    <>
      <div className="flex flex-col gap-4">
        {state === 'covered' ? (
          <p className="reader" style={{ color: 'var(--muted)' }}>
            Say it aloud or write it from memory. Take your time, then reveal it.
          </p>
        ) : (
          <Intact verse={verse} />
        )}
      </div>
      <div className="mt-auto flex flex-col gap-3">
        {state === 'read' && (
          <>
            <button className={btn} style={primary} onClick={() => setState(revealNext(state, 'cover'))}>Cover it and recall</button>
            <button className={btn} style={secondary} onClick={onDone}>Skip for today</button>
          </>
        )}
        {state === 'covered' && (
          <button className={btn} style={primary} onClick={() => setState(revealNext(state, 'reveal'))}>Reveal the verse</button>
        )}
        {state === 'revealed' && (
          <>
            <button className={btn} style={primary} onClick={onDone}>I had it, continue</button>
            <button className={btn} style={secondary} onClick={() => setState(revealNext(state, 'tryAgain'))}>I’ll try again</button>
          </>
        )}
      </div>
    </>
  )
}
