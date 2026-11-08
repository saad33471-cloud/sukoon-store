// Step 1 of 4: Check your basket (strategy §4).
// - One row per item: picture, name, price, [ − ] 2 [ + ], line total, Remove.
// - Remove can be undone (error prevention: an accidental click is easy to recover from).
// - Touch shortcut: swipe an item to the left to remove it (the Remove button does the same; Undo works for both).
// - Delivery cost is shown NOW, so the total never surprises anyone later.
// - One primary button: "Continue to delivery". No promo-code box, no upsells.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBasket } from '../state/basketStore.js'
import { orderTotals, FREE_DELIVERY_FROM } from '../utils/orderMaths.js'
import { formatPrice } from '../utils/format.js'
import { getProduct } from '../data/catalogue.js'
import StepIndicator from '../components/StepIndicator.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import Button from '../components/Button.jsx'
import CheckoutActions from '../components/CheckoutActions.jsx'
import { CHECKOUT_STEPS } from '../utils/checkoutSteps.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useSwipe } from '../gestures/useSwipe.js'
import { useGestures } from '../gestures/gestureStore.js'
import GestureHint from '../gestures/GestureHint.jsx'
import { GESTURES, SWIPE_REMOVE_DISTANCE } from '../gestures/config.js'
import { track } from '../study/track.js'
import { useSpeak } from '../hooks/useSpokenFeedback.js'

// A basket item that can be swiped left to reveal and trigger "Remove"
function SwipeRow({ onRemove, children }) {
  const { markHintSeen } = useGestures()
  const { dx, handlers } = useSwipe({
    allow: 'left',
    threshold: SWIPE_REMOVE_DISTANCE,
    enabled: GESTURES.swipeToRemove,
    onSwipe: () => {
      track('gesture', { gesture: 'swipe_remove', outcome: 'completed' })
      markHintSeen('remove')
      onRemove()
    },
    onCancel: () => track('gesture', { gesture: 'swipe_remove', outcome: 'cancelled', reason: 'too_short' }),
  })
  return (
    <li className={`swipe-row${dx === 0 ? ' swipe-row--snapping' : ''}`} {...handlers}>
      <div className="swipe-row__reveal" aria-hidden="true" style={{ opacity: Math.min(1, -dx / SWIPE_REMOVE_DISTANCE) }}>
        {-dx >= SWIPE_REMOVE_DISTANCE ? 'Release to remove' : 'Remove'}
      </div>
      <div className="basket-row" style={{ transform: `translateX(${dx}px)` }}>
        {children}
      </div>
    </li>
  )
}

export default function Basket() {
  usePageTitle('Your basket')
  const { items, setQuantity, replace } = useBasket()
  const navigate = useNavigate()
  const speak = useSpeak()
  const [removed, setRemoved] = useState(null) // { productId, quantity, position } of the last removed item

  const totals = orderTotals(items, 'standard')

  // method: 'button' or 'swipe' - logged so the study can compare how people remove items
  function remove(productId, method) {
    track('remove_item', { productId, method })
    setRemoved({ productId, quantity: items[productId], position: Object.keys(items).indexOf(productId) })
    setQuantity(productId, 0)
    speak(`${getProduct(productId)?.name} removed. Press Undo to put it back.`)
  }

  // Put the item back in the SAME place in the list (things moving around after Undo is confusing)
  function undo() {
    const entries = Object.entries(items).filter(([id]) => id !== removed.productId)
    entries.splice(removed.position, 0, [removed.productId, removed.quantity])
    replace(Object.fromEntries(entries))
    setRemoved(null)
    speak(`${getProduct(removed.productId)?.name} is back in your basket.`)
  }

  const undoMessage = removed && (
    <div className="notice" role="status">
      <span>
        You removed <strong>{getProduct(removed.productId)?.name}</strong> from your basket.
      </span>
      <Button variant="secondary" onClick={undo}>Undo – put it back</Button>
    </div>
  )

  if (totals.lines.length === 0) {
    return (
      <>
        <h1>Your basket is empty</h1>
        {undoMessage}
        <p>When you add things to your basket, they will appear here.</p>
        <Button to="/">Go to the shop</Button>
      </>
    )
  }

  return (
    <>
      <StepIndicator steps={CHECKOUT_STEPS} current={0} title="Check your basket" />
      {undoMessage}
      <GestureHint id="remove" when={GESTURES.swipeToRemove} />

      <ul className="basket-list" aria-label="Items in your basket">
        {totals.lines.map(({ product, quantity, lineTotal }) => (
          <SwipeRow key={product.id} onRemove={() => remove(product.id, 'swipe')}>
            <img className="basket-row__image" src={product.image} alt="" />
            <div className="basket-row__name">
              <Link to={`/product/${product.id}`}>{product.name}</Link>
              <span className="basket-row__meta">{product.size} · {formatPrice(product.price)} each</span>
            </div>
            <QuantityStepper
              value={quantity}
              onChange={(q) => {
                setQuantity(product.id, q)
                speak(`${q} ${product.name}.`)
              }}
              label={`Quantity of ${product.name}`}
            />
            <span className="basket-row__total">{formatPrice(lineTotal)}</span>
            <Button variant="quiet" onClick={() => remove(product.id, 'button')}>
              Remove<span className="visually-hidden"> {product.name}</span>
            </Button>
          </SwipeRow>
        ))}
      </ul>

      <dl className="totals">
        <div><dt>Items</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        <div>
          <dt>Delivery</dt>
          <dd>{totals.delivery === 0 ? 'Free' : formatPrice(totals.delivery)}</dd>
        </div>
        {totals.delivery > 0 && (
          <p className="totals__note">Delivery is free on orders over {formatPrice(FREE_DELIVERY_FROM)}.</p>
        )}
        <div className="totals__grand"><dt>Total to pay</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>

      <CheckoutActions
        backTo="/"
        backLabel="Keep shopping"
        continueLabel="Continue to delivery"
        onContinue={() => navigate('/checkout/delivery')}
      />
    </>
  )
}
