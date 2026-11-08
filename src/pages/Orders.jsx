// My orders: newest first. Each order shows when, what state it is in, and the total, with
// "See order details" and a one-click way to put the same items in the basket again
// (recognition over recall, strategy §2).
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { allOrders } from '../state/ordersStore.js'
import { useBasket } from '../state/basketStore.js'
import { getProduct } from '../data/catalogue.js'
import { formatPrice } from '../utils/format.js'
import { formatDate, fromISODate } from '../utils/dates.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import Button from '../components/Button.jsx'
import { useSpeak } from '../hooks/useSpokenFeedback.js'

export default function Orders() {
  usePageTitle('My orders')
  const orders = allOrders()
  const { add } = useBasket()
  const speak = useSpeak()
  const [reordered, setReordered] = useState(null) // id of the order just added to the basket

  function orderAgain(order) {
    for (const item of order.items) {
      if (getProduct(item.productId)) add(item.productId, item.quantity)
    }
    setReordered(order.id)
    speak('These items are in your basket again.')
  }

  return (
    <>
      <h1>My orders</h1>
      {orders.length === 0 && <p>You have no orders yet.</p>}

      <ul className="orders-list">
        {orders.map((order) => {
          const names = order.items.map((i) => getProduct(i.productId)?.name).filter(Boolean)
          return (
            <li key={order.id} className="order-card">
              <h2 className="order-card__title">
                Order {order.id}
                <span className="order-card__date">Ordered on {formatDate(fromISODate(order.date))}</span>
              </h2>
              <p>
                <strong>{order.status}</strong>
                {order.status !== 'Delivered' && order.deliveryDate && (
                  <> · arriving {formatDate(fromISODate(order.deliveryDate))}</>
                )}
              </p>
              <p>{names.join(', ')}</p>
              <p className="order-card__total">Total {formatPrice(order.total)}</p>

              <div className="order-card__actions">
                <Link className="btn btn--secondary" to={`/orders/${order.id}`}>
                  See order details<span className="visually-hidden"> for {order.id}</span>
                </Link>
                <Button variant="secondary" onClick={() => orderAgain(order)}>
                  Put these items in my basket again
                </Button>
              </div>
              <div role="status">
                {reordered === order.id && (
                  <p className="product-detail__added">
                    ✓ Added to your basket. <Link to="/basket">Go to basket</Link>
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
