// Digit span test (paper: the experts' recommended way to measure working memory capacity before use).
//   Forward:  numbers appear one at a time; type them in the same order.
//   Backward: type them in reverse order (this is the "working memory" part).
// Procedure: one practice item with feedback, then two trials per length, getting longer.
// Stops when both trials of a length are wrong. Span = the longest length with at least one correct.
// Numbers are shown for 1 second each with a short gap, in very large type.
import { useEffect, useRef, useState } from 'react'
import Button from '../../components/Button.jsx'
import { DIGIT_SPAN } from '../questionnaires.js'

const SHOW_MS = 1000
const GAP_MS = 300

function Instructions({ direction, onStart }) {
  return (
    <>
      <h1>{direction === 'forward' ? 'Remember the numbers' : 'Remember the numbers – backwards'}</h1>
      <p className="study-big">
        Numbers will appear in the box, one at a time. Watch carefully.
      </p>
      {direction === 'forward' ? (
        <p className="study-big">Then type them <strong>in the same order</strong>. For example, if you see 3 … 8 … 2, type <strong>382</strong>.</p>
      ) : (
        <p className="study-big">Then type them <strong>in reverse order</strong>, last number first. For example, if you see 3 … 8 … 2, type <strong>283</strong>.</p>
      )}
      <p>We will start with a practice.</p>
      <Button onClick={onStart}>I am ready</Button>
    </>
  )
}

// Shows a sequence one digit at a time, then asks for the answer
function Trial({ sequence, label, onAnswer }) {
  const [shown, setShown] = useState(0) // how many digits have been shown so far
  const [visible, setVisible] = useState(false)
  const [response, setResponse] = useState('')
  const inputRef = useRef(null)
  const done = shown >= sequence.length

  useEffect(() => {
    if (done) return undefined
    const showTimer = setTimeout(() => setVisible(true), GAP_MS)
    const hideTimer = setTimeout(() => {
      setVisible(false)
      setShown((n) => n + 1)
    }, GAP_MS + SHOW_MS)
    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [shown, done])

  useEffect(() => {
    if (done) inputRef.current?.focus()
  }, [done])

  function submit(event) {
    event.preventDefault()
    if (response.trim()) onAnswer(response.replace(/\D/g, ''))
  }

  return (
    <>
      <p className="study-progress">{label}</p>
      <div className="digit-box" aria-live="polite">
        {!done && visible ? sequence[shown] : ''}
      </div>
      {done && (
        <form onSubmit={submit} className="digit-answer">
          <label htmlFor="digit-response" className="field__label">Type the numbers you saw</label>
          <input
            id="digit-response"
            ref={inputRef}
            className="field__input digit-answer__input"
            inputMode="numeric"
            autoComplete="off"
            value={response}
            onChange={(e) => setResponse(e.target.value.replace(/\D/g, ''))}
          />
          <Button type="submit">Next</Button>
        </form>
      )}
    </>
  )
}

function expected(sequence, direction) {
  return direction === 'forward' ? sequence : [...sequence].reverse().join('')
}

// Runs one direction: practice, then trials until two misses at one length
function SpanRun({ direction, onDone }) {
  const test = DIGIT_SPAN[direction]
  const [stage, setStage] = useState('instructions') // instructions -> practice -> practice-feedback -> trials
  const [practiceCorrect, setPracticeCorrect] = useState(null)
  const [level, setLevel] = useState(0) // index into test.trials
  const [attempt, setAttempt] = useState(0) // 0 or 1 within a level
  const [results, setResults] = useState([]) // { length, sequence, response, correct }

  if (stage === 'instructions') return <Instructions direction={direction} onStart={() => setStage('practice')} />

  if (stage === 'practice') {
    return (
      <Trial
        key="practice"
        sequence={test.practice}
        label="Practice"
        onAnswer={(response) => {
          setPracticeCorrect(response === expected(test.practice, direction))
          setStage('practice-feedback')
        }}
      />
    )
  }

  if (stage === 'practice-feedback') {
    return (
      <>
        <h1>{practiceCorrect ? '✓ Well done' : 'Not quite'}</h1>
        <p className="study-big">
          The numbers were {test.practice.split('').join(' … ')}. The answer was{' '}
          <strong>{expected(test.practice, direction)}</strong>.
        </p>
        <p className="study-big">Now the real test begins. The lists will slowly get longer. Just do your best.</p>
        <Button onClick={() => setStage('trials')}>Start</Button>
      </>
    )
  }

  const sequence = test.trials[level][attempt]

  function handleAnswer(response) {
    const correct = response === expected(sequence, direction)
    const all = [...results, { length: sequence.length, sequence, response, correct }]
    setResults(all)

    if (attempt === 0) {
      setAttempt(1)
      return
    }
    const bothWrong = !all[all.length - 1].correct && !all[all.length - 2].correct
    if (bothWrong || level + 1 >= test.trials.length) {
      const passed = all.filter((r) => r.correct).map((r) => r.length)
      onDone({ span: passed.length ? Math.max(...passed) : 0, trials: all })
      return
    }
    setLevel(level + 1)
    setAttempt(0)
  }

  return (
    <Trial
      key={`${level}-${attempt}`}
      sequence={sequence}
      label={`${sequence.length} numbers`}
      onAnswer={handleAnswer}
    />
  )
}

export default function DigitSpan({ onDone }) {
  const [forward, setForward] = useState(null)

  if (!forward) return <SpanRun key="forward" direction="forward" onDone={setForward} />
  return (
    <SpanRun
      key="backward"
      direction="backward"
      onDone={(backward) =>
        onDone({ forward: forward.span, backward: backward.span, forwardTrials: forward.trials, backwardTrials: backward.trials })
      }
    />
  )
}
