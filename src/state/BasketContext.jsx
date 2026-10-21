// The basket, shared by every page (header count, product cards, product page, later checkout).
// It is saved in the browser, so closing the tab or refreshing never loses the shopper's basket
// (strategy §4: users must not lose their place).
//
// Shape: { [productId]: quantity }
import { useEffect, useState } from 'react'
import { BasketContext } from './basketStore.js'

const STORAGE_KEY = 'sukoon-basket'

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    return {}
  }
}

export function BasketProvider({ children }) {
  const [items, setItems] = useState(readSaved)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // storage blocked: the basket still works for this visit
    }
  }, [items])

  function add(productId, quantity = 1) {
    setItems((current) => ({ ...current, [productId]: (current[productId] ?? 0) + quantity }))
  }

  function setQuantity(productId, quantity) {
    setItems((current) => {
      const next = { ...current }
      if (quantity > 0) next[productId] = quantity
      else delete next[productId]
      return next
    })
  }

  function clear() {
    setItems({})
  }

  // Used by the study toolkit to give every participant the same starting basket
  function replace(newItems) {
    setItems({ ...newItems })
  }

  // Total number of items (2 bags of sugar + 1 tea = 3)
  const count = Object.values(items).reduce((sum, q) => sum + q, 0)

  return (
    <BasketContext.Provider value={{ items, count, add, setQuantity, clear, replace }}>
      {children}
    </BasketContext.Provider>
  )
}

