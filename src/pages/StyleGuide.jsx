// Developer page (not in the navigation): every design-system component in one place.
// Open /styleguide to check the components and take screenshots for the thesis.
import { useState } from 'react'
import Button from '../components/Button.jsx'
import ProductCard from '../components/ProductCard.jsx'
import StepIndicator from '../components/StepIndicator.jsx'
import { CHECKOUT_STEPS } from '../utils/checkoutSteps.js'

const SAMPLE_PRODUCTS = [
  { id: 'atta-10', name: 'Chakki atta', size: '10 kg bag', price: 1850, emoji: '🌾' },
  { id: 'rice-5', name: 'Basmati rice', size: '5 kg bag', price: 2400, emoji: '🍚' },
  { id: 'chai-450', name: 'Black tea (chai patti)', size: '450 g pack', price: 1250, emoji: '🍵' },
]

const STEP_TITLES = [
  'Check your basket',
  'Where should we send your order?',
  'How would you like to pay?',
  'Check everything and place your order',
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function StyleGuide() {
  const [basket, setBasket] = useState({})
  const [step, setStep] = useState(1)

  async function addToBasket(product) {
    await wait(600) // pretend network delay, to show the "Adding…" state
    setBasket((b) => ({ ...b, [product.id]: (b[product.id] ?? 0) + 1 }))
  }

  return (
    <>
      <h1>Style guide</h1>
      <p>Every reusable component, with the rule it follows.</p>

      <h2>Buttons</h2>
      <p>One primary button per screen. Every button is at least 56px tall.</p>
      <div className="sg-row">
        <Button>Add to basket</Button>
        <Button variant="secondary">← Back</Button>
        <Button variant="quiet">Change</Button>
        <Button busy busyLabel="Placing your order…">Place order</Button>
        <Button variant="secondary" to="/">Link styled as a button</Button>
      </div>

      <h2>Product cards</h2>
      <p>Photo, name, price, one button. Press "Add to basket" to see the lasting confirmation.</p>
      <ul className="product-grid">
        {SAMPLE_PRODUCTS.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} quantityInBasket={basket[p.id] ?? 0} onAdd={addToBasket} />
          </li>
        ))}
      </ul>

      <h2>Checkout step indicator</h2>
      <p>Showing step {step + 1}. Use these buttons to preview each step:</p>
      <div className="sg-row">
        {CHECKOUT_STEPS.map((label, i) => (
          <Button key={label} variant={i === step ? 'primary' : 'secondary'} onClick={() => setStep(i)}>
            {label}
          </Button>
        ))}
      </div>
      <div className="sg-frame">
        <StepIndicator steps={CHECKOUT_STEPS} current={step} title={STEP_TITLES[step]} />
      </div>
    </>
  )
}
