// Orders: the mock history plus any orders placed in this browser.
// New orders are saved in the browser so "My orders" and the confirmation page survive a refresh.
import { PAST_ORDERS } from '../data/pastOrders.js'
import { getProduct } from '../data/catalogue.js'
import { deliveryFee } from '../utils/orderMaths.js'

const STORAGE_KEY = 'sukoon-orders'

function readPlaced() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

// Give the mock history the same shape as new orders (prices, totals, status)
function completePastOrder(order) {
  const items = order.items.map((i) => ({ ...i, price: getProduct(i.productId)?.price ?? 0 }))
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const fee = deliveryFee('standard', subtotal)
  return { ...order, items, subtotal, deliveryFee: fee, total: subtotal + fee, status: 'Delivered', paymentMethod: 'cod' }
}

// Newest first
export function allOrders() {
  return [...readPlaced(), ...PAST_ORDERS.map(completePastOrder)]
}

export function getOrder(id) {
  return allOrders().find((o) => o.id === id)
}

export function saveOrder(order) {
  try {
    const others = readPlaced().filter((o) => o.id !== order.id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...others]))
  } catch {
    // storage blocked: the confirmation still shows from memory for this visit
  }
}

// Study privacy: participants type their OWN address in the checkout task. Remove every address that
// is not the demo shopper's from the saved orders (the order details page then shows no address).
export function forgetEnteredAddresses(isSavedAddress) {
  try {
    const placed = readPlaced()
    if (!placed.some((o) => o.address && !isSavedAddress(o.address))) return
    const cleaned = placed.map((o) => (o.address && !isSavedAddress(o.address) ? { ...o, address: null } : o))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned))
  } catch {
    // storage blocked: nothing was saved either
  }
}

export function newOrderId() {
  return `SK-${Math.floor(10000 + Math.random() * 90000)}`
}
