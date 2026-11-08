// One order. Two uses:
// 1. Right after checkout (justPlaced): the confirmation page, with a big "Thank you" and ✓.
// 2. From "My orders": the details of any order.
// Strategy §4: big order number, the delivery date, what to pay, and a clean "Print this page",
// because many older shoppers like to keep a paper copy.
import { useEffect } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { getOrder } from '../state/ordersStore.js'
import { useCheckout } from '../state/checkoutStore.js'
import { getProduct } from '../data/catalogue.js'
import { formatPrice } from '../utils/format.js'
import { formatDate, fromISODate } from '../utils/dates.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import AddressBlock from '../components/AddressBlock.jsx'
import PaymentSummary from '../components/PaymentSummary.jsx'
import Button from '../components/Button.jsx'
import NotFound from './NotFound.jsx'
import { useSpeak } from '../hooks/useSpokenFeedback.js'

export default function OrderDetails() {
  const { id } = useParams()
  const location = useLocation()
  const justPlaced = location.state?.justPlaced === true
  const order = getOrder(id)
  const { placedOrderId, acknowledgeOrder } = useCheckout()
  const speak = useSpeak()
  usePageTitle(order ? (justPlaced ? 'Order placed' : `Order ${order.id}`) : 'Page not found')

  // The hand-over from checkout is complete
  useEffect(() => {
    if (placedOrderId) acknowledgeOrder()
  }, [placedOrderId, acknowledgeOrder])

  // Spoken confirmation, once, when the order has just been placed
  useEffect(() => {
    if (justPlaced && order) speak(`Thank you. Your order is placed. Your order number is ${order.id.split('').join(' ')}.`)
  }, [justPlaced, order?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!order) return <NotFound />

  return (
    <>
      {justPlaced ? (
        <div className="confirmation">
          <p className="confirmation__tick" aria-hidden="true">✓</p>
          <h1>Thank you. Your order is placed.</h1>
        </div>
      ) : (
        <>
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'My orders', to: '/orders' }, { label: `Order ${order.id}` }]} />
          <h1>Order {order.id}</h1>
        </>
      )}

      <dl className="order-facts">
        <div><dt>Order number</dt><dd className="order-facts__big">{order.id}</dd></div>
        {order.deliveryDate && order.status !== 'Delivered' && (
          <div><dt>Arriving</dt><dd className="order-facts__big">{formatDate(fromISODate(order.deliveryDate))}</dd></div>
        )}
        <div><dt>Status</dt><dd>{order.status}</dd></div>
        <div><dt>Ordered on</dt><dd>{formatDate(fromISODate(order.date))}</dd></div>
      </dl>

      {justPlaced && (
        <p>Please write down your order number, or print this page. If you have any questions, call us on <a href="tel:080012345">0800-12345</a>.</p>
      )}

      <section className="review-box" aria-labelledby="order-items">
        <h2 id="order-items">Items</h2>
        <ul className="review-items">
          {order.items.map((item) => {
            const product = getProduct(item.productId)
            return (
              <li key={item.productId}>
                <span>{item.quantity} × {product?.name ?? item.productId}{product ? `, ${product.size}` : ''}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            )
          })}
        </ul>
        <dl className="totals totals--compact">
          <div><dt>Delivery</dt><dd>{order.deliveryFee === 0 ? 'Free' : formatPrice(order.deliveryFee)}</dd></div>
          <div className="totals__grand"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </section>

      {order.address && (
        <section className="review-box" aria-labelledby="order-delivery">
          <h2 id="order-delivery">Delivery to</h2>
          <AddressBlock address={order.address} />
        </section>
      )}

      <section className="review-box" aria-labelledby="order-payment">
        <h2 id="order-payment">Payment</h2>
        <PaymentSummary
          method={order.paymentMethod}
          total={order.total}
          wallet={order.wallet}
          cardLast4={order.cardLast4}
          delivered={order.status === 'Delivered'}
        />
      </section>

      <div className="checkout-actions__buttons no-print">
        <Button variant="secondary" onClick={() => window.print()}>🖨 Print this page</Button>
        <Button to="/">Back to the shop</Button>
      </div>
    </>
  )
}
