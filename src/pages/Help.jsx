// Help: how to reach a person, short step-by-step guides, and settings that make the shop easier.
// Cognitive model (docs/COGNITIVE_MODEL.md):
//   - Goal formation: someone who "does not know where to begin" finds every main task here, in their words
//   - Memory and learning: the steps use the exact labels on the buttons, so they can be followed later
//     without remembering anything (recognition over recall)
//   - Feedback: optional spoken confirmations are switched on here
// The conventional store keeps a plain "Help centre" with contact details only (features.js: plainHelp).
import { Link } from 'react-router-dom'
import { useFeature } from '../design/designStore.js'
import { useSpokenFeedbackSetting, speechSupported } from '../hooks/useSpokenFeedback.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

const GUIDES = [
  {
    id: 'find',
    title: 'Find something to buy',
    steps: [
      'Type what you want in the big box at the top of the page, for example "rice" or "chawal".',
      <>Press the orange <strong>Search</strong> button.</>,
      <>Or go to the <Link to="/">Home</Link> page and choose a category, such as “Flour, rice and daal”.</>,
    ],
  },
  {
    id: 'add',
    title: 'Put something in your basket',
    steps: [
      <>Press <strong>Add to basket</strong> under the product.</>,
      <>You will see <strong>“✓ 1 in your basket”</strong> on its photo. That means it worked.</>,
      <>The word <strong>Basket</strong> at the top of the page shows how many things you have.</>,
    ],
  },
  {
    id: 'change',
    title: 'Change how many, or take something out',
    steps: [
      <>Press <strong>Basket</strong> at the top of the page.</>,
      <>Press <strong>+</strong> to buy one more, or <strong>−</strong> to buy one less.</>,
      <>Press <strong>Remove</strong> to take it out. If that was a mistake, press <strong>Undo – put it back</strong>.</>,
    ],
  },
  {
    id: 'order',
    title: 'Place your order',
    steps: [
      <>Press <strong>Basket</strong>, then <strong>Continue to delivery</strong>.</>,
      'Choose your address, or write a new one. Then choose when it should arrive.',
      <>Choose how to pay. <strong>Cash on Delivery</strong> is already chosen: you pay when it arrives.</>,
      <>Check everything, then press <strong>Place order</strong>. You will see “Thank you. Your order is placed.” and your order number.</>,
      <>There are 4 steps. The top of each page tells you which step you are on. Press <strong>Back</strong> at the bottom to go back a step; nothing is lost.</>,
    ],
  },
  {
    id: 'orders',
    title: 'See when your order will arrive',
    steps: [
      <>Press <Link to="/orders">My orders</Link> at the top of the page.</>,
      'Find your order number. The day it will arrive is written next to it.',
      <>Press <strong>See order details</strong> to see everything in that order.</>,
    ],
  },
]

export default function Help() {
  usePageTitle('Help')
  const plainHelp = useFeature('plainHelp')

  return (
    <>
      <h1>{plainHelp ? 'Help centre' : 'Help'}</h1>
      <p className="help-contact">
        Call us on <a href="tel:080012345">0800-12345</a>, 9am to 9pm, every day. A real person will answer.
      </p>

      {!plainHelp && (
        <>
          <section className="section" aria-labelledby="guides-heading">
            <h2 id="guides-heading">How do I…?</h2>
            <ul className="help-index">
              {GUIDES.map((g) => (
                <li key={g.id}><a href={`#${g.id}`}>{g.title}</a></li>
              ))}
            </ul>
            {GUIDES.map((g) => (
              <section key={g.id} id={g.id} className="help-guide" aria-labelledby={`${g.id}-heading`}>
                <h3 id={`${g.id}-heading`}>{g.title}</h3>
                <ol className="help-steps">
                  {g.steps.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
              </section>
            ))}
          </section>

          <section className="section" aria-labelledby="easier-heading">
            <h2 id="easier-heading">Make the shop easier to use</h2>
            <p><strong>Bigger writing:</strong> use <strong>Text size</strong> at the top of every page.</p>
            {speechSupported && <SpokenFeedbackSetting />}
          </section>
        </>
      )}
    </>
  )
}

function SpokenFeedbackSetting() {
  const [on, setOn] = useSpokenFeedbackSetting()
  return (
    <div className="help-setting" role="group" aria-labelledby="spoken-label">
      <p id="spoken-label">
        <strong>Read messages out loud:</strong> the shop says out loud what has happened, for example
        “Basmati rice is in your basket”.
      </p>
      {/* Same look as the Text size control, so it is recognised as a setting */}
      <span className="text-size__options">
        <button type="button" className="text-size__btn" aria-pressed={!on} onClick={() => setOn(false)}>Off</button>
        <button type="button" className="text-size__btn" aria-pressed={on} onClick={() => setOn(true)}>On</button>
      </span>
    </div>
  )
}
