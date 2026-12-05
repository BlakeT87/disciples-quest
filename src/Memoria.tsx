import { useEffect, useMemo, useRef, useState } from 'react'
import { Citation } from './Citation'
import { ALLOW_TEXT_EXERCISES } from './lib/flags'
import {
  gapIndices, hangmanWord, hintLetter, isCorrect, isCorrectWithHint, isSolved, lettersIn, memoriaNext, revealNext,
  splitWord, words, type GapPhase, type MemoriaState, type RevealState,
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
  return ALLOW_TEXT_EXERCISES ? <Practice verse={verse} onDone={onDone} /> : <Reveal verse={verse} onDone={onDone} />
}

function Intact({ verse, showRef = true }: { verse: Passage; showRef?: boolean }) {
  return (
    <>
      <p className="reader whitespace-pre-line">{showRef ? `${verse.reference}\n${verse.content.trim()}` : verse.content.trim()}</p>
      <Citation copyright={verse.copyright} />
    </>
  )
}

// read -> three typed fill-in-the-gap rounds (the last shows first letters) -> done
function Practice({ verse, onDone }: { verse: Passage; onDone: () => void }) {
  const [state, setState] = useState<MemoriaState>('read')
  const [phase, setPhase] = useState<GapPhase>(1)
  const go = (a: Parameters<typeof memoriaNext>[1]) => setState(memoriaNext(state, a))

  if (state === 'gaps')
    return (
      <Gaps
        key={phase}
        verse={verse}
        phase={phase}
        onNext={() => (phase < 3 ? setPhase((phase + 1) as GapPhase) : go('finish'))}
        onBack={() => { setPhase(1); go('back') }}
      />
    )
  if (state === 'letters') return <Letters verse={verse} onFinish={() => go('finish')} onBack={() => go('back')} />

  return (
    <>
      <div className="flex flex-col gap-4">
        <p className="heading text-sm" style={{ color: 'var(--muted)' }}>{verse.reference}</p>
        <Intact verse={verse} showRef={false} />
      </div>
      <div className="mt-auto flex flex-col gap-3">
        {state === 'read' && (
          <>
            <button className={btn} style={primary} onClick={() => { setPhase(1); go('gaps') }}>Fill in the gaps</button>
            <button className={btn} style={secondary} onClick={onDone}>Skip for today</button>
            <div className="flex justify-between text-sm">
              <button className="underline" onClick={() => { setPhase(3); go('gaps') }}>Jump to the last round</button>
              <button className="underline" onClick={() => go('letters')}>Try the letter game</button>
            </div>
          </>
        )}
        {state === 'done' && (
          <>
            <button className={btn} style={primary} onClick={onDone}>Continue</button>
            <button className={btn} style={secondary} onClick={() => go('back')}>Practice again</button>
          </>
        )}
      </div>
    </>
  )
}

const ROUND_LABEL = ['', 'Some gaps', 'Most gaps', 'Every word, with first letters'] as const

function Gaps({ verse, phase, onNext, onBack }: { verse: Passage; phase: GapPhase; onNext: () => void; onBack: () => void }) {
  const ws = useMemo(() => words(verse.content), [verse.content])
  const blanks = useMemo(() => gapIndices(ws, phase), [ws, phase])
  const hinted = phase === 3 // final round shows each word's first letter on the same screen
  const [typed, setTyped] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const [peek, setPeek] = useState(false)
  const box = useRef<HTMLParagraphElement>(null)
  // start typing immediately: focus the first empty gap when a round opens or the peek closes
  useEffect(() => {
    if (!peek) box.current?.querySelector('input')?.focus()
  }, [phase, peek])

  const ok = (i: number) => (hinted ? isCorrectWithHint : isCorrect)(typed[i] ?? '', ws[i])
  const right = [...blanks].filter(ok).length
  const missed = blanks.size - right
  const allRight = missed === 0

  const nextInput = (el: HTMLInputElement) => {
    const all = [...(box.current?.querySelectorAll('input') ?? [])]
    all[all.indexOf(el) + 1]?.focus()
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <p className="heading text-sm" style={{ color: 'var(--muted)' }}>
          {verse.reference} · Round {phase} of 3 · {ROUND_LABEL[phase]}
        </p>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Type the missing words{hinted ? ' (each box starts with the first letter; type the rest, or the whole word)' : ''}. Press space for
          the next gap. Nothing is graded; the count only helps you decide whether to keep studying.
        </p>
        {peek ? (
          <Intact verse={verse} showRef={false} />
        ) : (
          <p ref={box} className="reader" style={{ lineHeight: 2.9 }}>
            {ws.map((w, i) => {
              if (!blanks.has(i)) return <span key={i} className="mr-2">{w}</span>
              const { lead, body, trail } = splitWord(w)
              const good = checked && ok(i)
              const bad = checked && !good
              const first = hinted ? [...body][0] ?? '' : ''
              const restLen = hinted ? Math.max(1, [...body].length - 1) : [...body].length
              return (
                <span key={i} className="mr-2 whitespace-nowrap">
                  {lead}
                  <span
                    className="inline-flex items-baseline rounded-md px-1"
                    style={{
                      background: 'var(--surface)',
                      border: `1px solid ${good ? 'var(--ok)' : bad ? 'var(--bad)' : 'var(--border)'}`,
                      borderBottom: `2px solid ${good ? 'var(--ok)' : bad ? 'var(--bad)' : 'var(--muted)'}`,
                    }}
                  >
                    {hinted && <span style={{ color: 'var(--muted)' }}>{first}</span>}
                    <input
                      value={typed[i] ?? ''}
                      onChange={(e) => { setTyped({ ...typed, [i]: e.target.value }); setChecked(false) }}
                      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); nextInput(e.currentTarget) } }}
                      aria-label={`Missing word ${i + 1}${hinted ? `, starts with ${first}` : ''}`}
                      autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
                      size={Math.max(2, restLen)}
                      className="bg-transparent outline-none"
                      style={{ color: 'var(--text)', fontFamily: 'inherit', fontSize: 'inherit', border: 0, padding: 0 }}
                    />
                  </span>
                  {trail}
                </span>
              )
            })}
          </p>
        )}
        {checked && (
          <p role="status" className="reader">
            {allRight ? 'Every gap is filled in correctly.' : `${right} of ${blanks.size} correct. ${missed} still to go.`}
          </p>
        )}
      </div>
      <div className="mt-auto flex flex-col gap-3">
        {!checked || !allRight ? (
          <button className={btn} style={primary} onClick={() => setChecked(true)}>{checked ? 'Check again' : 'Check my answers'}</button>
        ) : (
          <button className={btn} style={primary} onClick={onNext}>{phase < 3 ? 'Next round' : 'Finish'}</button>
        )}
        <button className={btn} style={secondary} onClick={() => setPeek(!peek)}>{peek ? 'Back to the gaps' : 'Peek at the verse'}</button>
        <div className="flex justify-between text-sm">
          <button className="underline" onClick={onNext}>{phase < 3 ? 'Skip this round' : 'Done for today'}</button>
          <button className="underline" onClick={onBack}>Back to the verse</button>
        </div>
      </div>
    </>
  )
}

// Optional extra: hangman-style letter game.
function Letters({ verse, onFinish, onBack }: { verse: Passage; onFinish: () => void; onBack: () => void }) {
  const [guessed, setGuessed] = useState<Set<string>>(new Set())
  const text = verse.content
  const ws = useMemo(() => words(text), [text])
  const letters = useMemo(() => lettersIn(text), [text])
  const solved = isSolved(text, guessed)
  const guess = (l: string) => setGuessed(new Set(guessed).add(l))
  return (
    <>
      <div className="flex flex-col gap-4">
        <p className="heading text-sm" style={{ color: 'var(--muted)' }}>{verse.reference} · Letter game</p>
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
        <button className="text-sm underline self-start" onClick={() => { const h = hintLetter(text, guessed); if (h) guess(h) }}>
          Give me a letter
        </button>
        {solved && <p className="reader" role="status">You have the whole verse.</p>}
      </div>
      <div className="mt-auto flex flex-col gap-3">
        <button className={btn} style={primary} onClick={onFinish}>{solved ? 'Continue' : 'Show me the verse'}</button>
        <button className={btn} style={secondary} onClick={onBack}>Back to the verse</button>
      </div>
    </>
  )
}

// Unaltered fallback (ALLOW_TEXT_EXERCISES = false): read, cover entirely, reveal intact.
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
