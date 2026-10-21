// Step 1 of 4: Check your basket (strategy §4).
// - One row per item: picture, name, price, [ − ] 2 [ + ], line total, Remove.
// - Remove can be undone (error prevention: an accidental click is easy to recover from).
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

export default function Basket() {
  usePageTitle('Your basket')
  const { items, add, setQuantity } = useBasket()
  const navigate = useNavigate()
  const [removed, setRemoved] = useState(null) // { productId, quantity } of the last removed item

  const totals = orderTotals(items, 'standard')

  function remove(productId) {
    setRemoved({ productId, quantity: items[productId] })
    setQuantity(productId, 0)
  }

  function undo() {
    add(removed.productId, removed.quantity)
    setRemoved(null)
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

      <ul className="basket-list" aria-label="Items in your basket">
        {totals.lines.map(({ product, quantity, lineTotal }) => (
          <li key={product.id} className="basket-row">
            <span className="basket-row__image" aria-hidden="true">{product.emoji}</span>
            <div className="basket-row__name">
              <Link to={`/product/${product.id}`}>{product.name}</Link>
              <span className="basket-row__meta">{product.size} · {formatPrice(product.price)} each</span>
            </div>
            <QuantityStepper
              value={quantity}
              onChange={(q) => setQuantity(product.id, q)}
              label={`Quantity of ${product.name}`}
            />
            <span className="basket-row__total">{formatPrice(lineTotal)}</span>
            <Button variant="quiet" onClick={() => remove(product.id)}>
              Remove<span className="visually-hidden"> {product.name}</span>
            </Button>
          </li>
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
