// Mock order history for the demo shopper, so "Buy again" has something to show.
// In the study, every participant sees the same history, so tasks like
// "Order your usual tea again" are identical for everyone.

export const PAST_ORDERS = [
  {
    id: 'SK-10482',
    date: '2026-10-08',
    items: [
      { productId: 'tea-950g', quantity: 1 },
      { productId: 'sugar-1kg', quantity: 2 },
      { productId: 'milk-1l', quantity: 6 },
      { productId: 'rusk-200g', quantity: 1 },
    ],
  },
  {
    id: 'SK-10217',
    date: '2026-09-21',
    items: [
      { productId: 'atta-10kg', quantity: 1 },
      { productId: 'daal-masoor-1kg', quantity: 1 },
      { productId: 'oil-5l', quantity: 1 },
      { productId: 'soap-3', quantity: 1 },
    ],
  },
]

// Products bought before, most recent first, without repeats.
export function buyAgainProductIds(limit = 4) {
  const ids = []
  for (const order of PAST_ORDERS) {
    for (const item of order.items) {
      if (!ids.includes(item.productId)) ids.push(item.productId)
    }
  }
  return ids.slice(0, limit)
}
