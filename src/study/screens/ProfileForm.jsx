// Before the tasks: a few questions about experience and motivation (paper: prior knowledge and
// motivation are part of the user model and must be measured before measuring load).
// One question per card, big choices, nothing typed.
import { useState } from 'react'
import RadioCard from '../../components/RadioCard.jsx'
import Button from '../../components/Button.jsx'
import {
  PROFILE_QUESTIONS, AGREE_SCALE, CONFIDENCE_STATEMENT, MOTIVATION_STATEMENTS,
} from '../questionnaires.js'

const AGREE_ITEMS = [CONFIDENCE_STATEMENT, ...MOTIVATION_STATEMENTS]

export default function ProfileForm({ onDone }) {
  const [answers, setAnswers] = useState({})
  const [showMissing, setShowMissing] = useState(false)

  const allIds = [...PROFILE_QUESTIONS.map((q) => q.id), ...AGREE_ITEMS.map((s) => s.id)]
  const missing = allIds.filter((id) => answers[id] === undefined)

  function set(id, value) {
    setAnswers((a) => ({ ...a, [id]: value }))
  }

  function finish() {
    if (missing.length > 0) {
      setShowMissing(true)
      document.getElementById(`q-${missing[0]}`)?.scrollIntoView({ block: 'start' })
      return
    }
    const motivation = MOTIVATION_STATEMENTS.map((s) => answers[s.id])
    onDone({
      ...answers,
      motivationMean: Math.round((motivation.reduce((a, b) => a + b, 0) / motivation.length) * 100) / 100,
    })
  }

  return (
    <>
      <h1>A few questions about you</h1>
      <p>There are no right or wrong answers. Your name is not recorded.</p>

      {PROFILE_QUESTIONS.map((q) => (
        <fieldset key={q.id} id={`q-${q.id}`} className="choice-group study-question">
          <legend className="choice-group__legend">{q.question}</legend>
          {showMissing && answers[q.id] === undefined && (
            <p className="field__error"><span aria-hidden="true">⚠ </span>Please choose one answer.</p>
          )}
          {q.options.map((option) => (
            <RadioCard
              key={option}
              name={q.id}
              value={option}
              checked={answers[q.id] === option}
              onChange={(v) => set(q.id, v)}
              title={option}
            />
          ))}
        </fieldset>
      ))}

      <h2>How much do you agree?</h2>
      {AGREE_ITEMS.map((item) => (
        <fieldset key={item.id} id={`q-${item.id}`} className="choice-group study-question">
          <legend className="choice-group__legend">“{item.statement}”</legend>
          {showMissing && answers[item.id] === undefined && (
            <p className="field__error"><span aria-hidden="true">⚠ </span>Please choose one answer.</p>
          )}
          <div className="agree-scale">
            {AGREE_SCALE.map((label, index) => (
              <RadioCard
                key={label}
                name={item.id}
                value={index + 1}
                checked={answers[item.id] === index + 1}
                onChange={(v) => set(item.id, v)}
                title={label}
              />
            ))}
          </div>
        </fieldset>
      ))}

      <div className="checkout-actions__buttons">
        <Button onClick={finish} className="checkout-actions__continue">Continue</Button>
      </div>
    </>
  )
}
