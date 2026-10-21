// All money and delivery rules in one place, so the basket, checkout and confirmation always agree.
// Strategy §4: delivery cost is shown from the basket onwards, so the final total never surprises anyone.
import { getProduct } from '../data/catalogue.js'
import { addDays } from './dates.js'

export const FREE_DELIVERY_FROM = 3000
export const STANDARD_DELIVERY_FEE = 200

// Strategy §4: at most 2 delivery choices, with real dates, standard pre-selected.
export const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Standard delivery', days: 2 },
  { id: 'next-day', label: 'Next-day delivery', days: 1, fee: 350 },
]

export function deliveryFee(speedId, subtotal) {
  const option = DELIVERY_OPTIONS.find((o) => o.id === speedId) ?? DELIVERY_OPTIONS[0]
  if (option.fee !== undefined) return option.fee
  return subtotal >= FREE_DELIVERY_FROM ? 0 : STANDARD_DELIVERY_FEE
}

export function deliveryDate(speedId, from = new Date()) {
  const option = DELIVERY_OPTIONS.find((o) => o.id === speedId) ?? DELIVERY_OPTIONS[0]
  return addDays(from, option.days)
}

// Basket { id: qty } -> lines with product details and line totals
export function basketLines(items) {
  return Object.entries(items)
    .map(([id, quantity]) => ({ product: getProduct(id), quantity }))
    .filter((line) => line.product && line.quantity > 0)
    .map((line) => ({ ...line, lineTotal: line.product.price * line.quantity }))
}

export function orderTotals(items, speedId = 'standard') {
  const lines = basketLines(items)
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0)
  const delivery = deliveryFee(speedId, subtotal)
  const count = lines.reduce((sum, l) => sum + l.quantity, 0)
  return { lines, subtotal, delivery, total: subtotal + delivery, count }
}
