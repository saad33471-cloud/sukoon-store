// Step 4 of 4: Check everything and place your order (strategy §4).
// - Three boxed sections (Items · Delivery · Payment), each with a "Change" link that goes to that
//   step and comes straight back here afterwards.
// - The final button says exactly what will happen, with the amount: "Place order · Rs 4,965".
// - After one click it is disabled and says "Placing your order…" (no accidental double orders).
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useCheckout } from '../../state/checkoutStore.js'
import { useBasket } from '../../state/basketStore.js'
import { saveOrder, newOrderId } from '../../state/ordersStore.js'
import { orderTotals, deliveryDate, DELIVERY_OPTIONS } from '../../utils/orderMaths.js'
import { validateAddress, validateCard, validateWallet, digitsOnly } from '../../utils/validation.js'
import { formatDate, toISODate } from '../../utils/dates.js'
import { formatPrice } from '../../utils/format.js'
import { CHECKOUT_STEPS } from '../../utils/checkoutSteps.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import { track } from '../../study/track.js'
import StepIndicator from '../../components/StepIndicator.jsx'
import AddressBlock from '../../components/AddressBlock.jsx'
import PaymentSummary from '../../components/PaymentSummary.jsx'
import CheckoutActions from '../../components/CheckoutActions.jsx'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function Review() {
  usePageTitle('Check your order – step 4 of 4')
  const { items, clear } = useBasket()
  const checkout = useCheckout()
  const { address, speed, paymentMethod, wallet, card } = checkout
  const [placing, setPlacing] = useState(false)
  const [today] = useState(() => new Date()) // fixed once, so the date shown is the date ordered

  const totals = orderTotals(items, speed)
  const arrives = deliveryDate(speed, today)
  const speedLabel = DELIVERY_OPTIONS.find((o) => o.id === speed)?.label

  // Anything missing (e.g. the page was refreshed and card details, which are never saved, are gone)?
  // Send the shopper to the step that needs it rather than failing at the last moment.
  if (Object.keys(validateAddress(address)).length > 0) return <Navigate to="/checkout/delivery" replace />
  if (paymentMethod === 'card' && Object.keys(validateCard(card)).length > 0) {
    return <Navigate to="/checkout/payment" replace />
  }
  if (paymentMethod === 'wallet' && Object.keys(validateWallet(wallet)).length > 0) {
    return <Navigate to="/checkout/payment" replace />
  }

  const cardLast4 = digitsOnly(card.number).slice(-4)

  async function placeOrder() {
    setPlacing(true)
    await wait(1200) // pretend to talk to the server
    const order = {
      id: newOrderId(),
      date: toISODate(today),
      // placeOrder runs on a click, not while drawing the page, so reading the clock here is safe
      // eslint-disable-next-line react/purity
      placedAt: Date.now(),
      items: totals.lines.map((l) => ({ productId: l.product.id, quantity: l.quantity, price: l.product.price })),
      subtotal: totals.subtotal,
      deliveryFee: totals.delivery,
      total: totals.total,
      deliverySpeed: speed,
      deliveryDate: toISODate(arrives),
      address,
      paymentMethod,
      wallet: paymentMethod === 'wallet' ? wallet : undefined,
      cardLast4: paymentMethod === 'card' ? cardLast4 : undefined, // never the full number
      status: 'Being packed',
    }
    saveOrder(order)
    track('order_placed', { orderId: order.id, paymentMethod })
    clear()
    checkout.finishOrder(order.id) // CheckoutLayout then moves to the confirmation page
  }

  return (
    <>
      <StepIndicator steps={CHECKOUT_STEPS} current={3} title="Check everything and place your order" />

      <section className="review-box" aria-labelledby="review-items">
        <div className="review-box__head">
          <h2 id="review-items">Items</h2>
          <Link to="/basket" className="review-box__change">Change<span className="visually-hidden"> items</span></Link>
        </div>
        <ul className="review-items">
          {totals.lines.map(({ product, quantity, lineTotal }) => (
            <li key={product.id}>
              <span>{quantity} × {product.name}, {product.size}</span>
              <span>{formatPrice(lineTotal)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="review-box" aria-labelledby="review-delivery">
        <div className="review-box__head">
          <h2 id="review-delivery">Delivery</h2>
          <Link to="/checkout/delivery?from=review" className="review-box__change">
            Change<span className="visually-hidden"> delivery</span>
          </Link>
        </div>
        <AddressBlock address={address} />
        <p><strong>{speedLabel}:</strong> arrives {formatDate(arrives)}</p>
      </section>

      <section className="review-box" aria-labelledby="review-payment">
        <div className="review-box__head">
          <h2 id="review-payment">Payment</h2>
          <Link to="/checkout/payment?from=review" className="review-box__change">
            Change<span className="visually-hidden"> payment</span>
          </Link>
        </div>
        <PaymentSummary method={paymentMethod} total={totals.total} wallet={wallet} cardLast4={cardLast4} />
      </section>

      <dl className="totals">
        <div><dt>Items</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
        <div><dt>Delivery</dt><dd>{totals.delivery === 0 ? 'Free' : formatPrice(totals.delivery)}</dd></div>
        <div className="totals__grand"><dt>Total to pay</dt><dd>{formatPrice(totals.total)}</dd></div>
      </dl>

      <CheckoutActions
        backTo={placing ? undefined : '/checkout/payment'}
        backLabel="Back to payment"
        continueLabel={`Place order · ${formatPrice(totals.total)}`}
        onContinue={placeOrder}
        busy={placing}
        busyLabel="Placing your order… please don't close this page"
      />
    </>
  )
}
