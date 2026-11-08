// Screens around each task: the instructions, the answer question, and the ratings.
import { useState } from 'react'
import Button from '../../components/Button.jsx'
import RadioCard from '../../components/RadioCard.jsx'
import { PAAS_LABELS, TLX_ITEMS, AGREE_SCALE, STAGE_STATEMENTS } from '../questionnaires.js'

// The task card: also shown again from the task bar ("Show the task again")
export function TaskCard({ task }) {
  return (
    <div className="task-card">
      {task.instruction.map((line) => (
        <p key={line} className="study-big">{line}</p>
      ))}
    </div>
  )
}

// part: "Part 1 · " when the session has two stores, otherwise empty
export function TaskIntro({ tasks, index, part, onStart }) {
  const task = tasks[index]
  return (
    <>
      <p className="study-progress">{part}Task {index + 1} of {tasks.length}</p>
      <h1>{task.title}</h1>
      <TaskCard task={task} />
      <p>
        Take your time. There is no rush. If you get stuck, you can press “Stop this task” at the bottom of the
        screen. That is completely fine.
      </p>
      <Button onClick={onStart}>Start the task</Button>
    </>
  )
}

export function TaskQuestion({ question, onAnswer }) {
  const [choice, setChoice] = useState(null)
  return (
    <>
      <h1>{question.prompt}</h1>
      <fieldset className="choice-group">
        <legend className="visually-hidden">{question.prompt}</legend>
        {question.options.map((option) => (
          <RadioCard key={option} name="answer" value={option} checked={choice === option} onChange={setChoice} title={option} />
        ))}
        <RadioCard name="answer" value="I don't know" checked={choice === "I don't know"} onChange={setChoice} title="I don't know" />
      </fieldset>
      <div className="checkout-actions__buttons">
        <Button onClick={() => onAnswer(choice)} disabled={!choice} className="checkout-actions__continue">Continue</Button>
      </div>
    </>
  )
}

// Paas mental effort: 9 big options in a column, words not just numbers
export function PaasScale({ onDone }) {
  const [value, setValue] = useState(null)
  return (
    <>
      <h1>How much mental effort did that task take?</h1>
      <p>Choose the answer that fits best.</p>
      <fieldset className="choice-group">
        <legend className="visually-hidden">Mental effort for this task</legend>
        {PAAS_LABELS.map((label, index) => (
          <RadioCard key={label} name="paas" value={index + 1} checked={value === index + 1} onChange={setValue} title={label} />
        ))}
      </fieldset>
      <div className="checkout-actions__buttons">
        <Button onClick={() => onDone(value)} disabled={value === null} className="checkout-actions__continue">Continue</Button>
      </div>
    </>
  )
}

// One NASA-TLX scale: 21 big squares from 0 to 100 in steps of 5, with the anchor words at each end.
// (Buttons instead of a slider: sliders are hard to control with an unsteady hand.)
function TlxScale({ item, value, onChange }) {
  const steps = Array.from({ length: 21 }, (_, i) => i * 5)
  return (
    <fieldset className="tlx">
      <legend className="tlx__question">{item.question}</legend>
      <div className="tlx__scale">
        {steps.map((step) => (
          <button
            key={step}
            type="button"
            className={`tlx__step${value === step ? ' tlx__step--chosen' : ''}${step === 50 ? ' tlx__step--middle' : ''}`}
            aria-pressed={value === step}
            aria-label={`${step} out of 100`}
            onClick={() => onChange(step)}
          />
        ))}
      </div>
      <div className="tlx__anchors" aria-hidden="true">
        <span>{item.low}</span>
        <span>{item.high}</span>
      </div>
    </fieldset>
  )
}

export function NasaTlx({ title, onDone }) {
  const [values, setValues] = useState({})
  const complete = TLX_ITEMS.every((item) => typeof values[item.id] === 'number')
  return (
    <>
      <h1>{title}</h1>
      <p>For each question, tap or click one square. Left means low, right means high.</p>
      {/* Shown only on a tablet held upright, where the 21 squares are narrower (see study.css) */}
      <p className="tlx__rotate-hint">Tip: these questions are easier with the tablet turned sideways.</p>
      {TLX_ITEMS.map((item) => (
        <TlxScale
          key={item.id}
          item={item}
          value={values[item.id]}
          onChange={(v) => setValues((current) => ({ ...current, [item.id]: v }))}
        />
      ))}
      <div className="checkout-actions__buttons">
        <Button onClick={() => onDone(values)} disabled={!complete} className="checkout-actions__continue">Continue</Button>
      </div>
    </>
  )
}

// Norman's stages, once per store: six statements, each answered on the same 5-point agree scale as the
// profile questions (big cards with words, nothing typed).
export function StageRatings({ title, onDone }) {
  const [values, setValues] = useState({})
  const complete = STAGE_STATEMENTS.every((item) => typeof values[item.id] === 'number')
  return (
    <>
      <h1>{title}</h1>
      <p>How much do you agree? There are no right or wrong answers.</p>
      {STAGE_STATEMENTS.map((item) => (
        <fieldset key={item.id} className="choice-group study-question">
          <legend className="choice-group__legend">“{item.statement}”</legend>
          <div className="agree-scale">
            {AGREE_SCALE.map((label, index) => (
              <RadioCard
                key={label}
                name={`stage-${item.id}`}
                value={index + 1}
                checked={values[item.id] === index + 1}
                onChange={(v) => setValues((current) => ({ ...current, [item.id]: v }))}
                title={label}
              />
            ))}
          </div>
        </fieldset>
      ))}
      <div className="checkout-actions__buttons">
        <Button onClick={() => onDone(values)} disabled={!complete} className="checkout-actions__continue">Continue</Button>
      </div>
    </>
  )
}
