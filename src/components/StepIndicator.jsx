// Checkout progress (strategy §4): users always see where they are, what is done and what is left.
// It also renders the page's <h1>, so the heading always says the step number AND the task in plain words:
//   "Step 2 of 4" / "Where should we send your order?"
//
// steps: ['Basket', 'Delivery', 'Payment', 'Check and order']
// current: index of the current step (0 = first)
// title: the plain-language task for this step
import './StepIndicator.css'

export default function StepIndicator({ steps, current, title }) {
  return (
    <div className="steps">
      <ol className="steps__list" aria-label="Checkout progress">
        {steps.map((label, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'todo'
          return (
            <li
              key={label}
              className={`steps__item steps__item--${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="steps__marker" aria-hidden="true">
                {state === 'done' ? '✓' : index + 1}
              </span>
              <span className="steps__label">
                {label}
                {state === 'done' && <span className="visually-hidden"> (done)</span>}
              </span>
            </li>
          )
        })}
      </ol>

      <h1 className="steps__heading">
        <span className="steps__count">Step {current + 1} of {steps.length}</span>
        {title}
      </h1>
    </div>
  )
}
