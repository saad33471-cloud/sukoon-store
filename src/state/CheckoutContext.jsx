// Everything the shopper has chosen in checkout, saved as they go (strategy §4: going Back,
// refreshing, or coming back later resumes with everything still filled in).
//
// Card details are the one exception: they are kept in memory only and never saved in the browser.
// (This store is a mock and sends nothing anywhere; a real store would use the payment provider's own form.)
import { useEffect, useState } from 'react'
import { CheckoutContext } from './checkoutStore.js'
import { SAVED_ADDRESS, EMPTY_ADDRESS } from '../data/savedAddress.js'

const STORAGE_KEY = 'sukoon-checkout'

const INITIAL = {
  addressChoice: 'saved', // 'saved' | 'new'
  newAddress: EMPTY_ADDRESS,
  speed: 'standard',
  paymentMethod: 'cod', // Cash on Delivery is the default (most trusted, no typing)
  wallet: { provider: 'jazzcash', phone: '' },
}

const EMPTY_CARD = { number: '', expiry: '', cvc: '', name: '' }

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved ? { ...INITIAL, ...saved } : INITIAL
  } catch {
    return INITIAL
  }
}

export function CheckoutProvider({ children }) {
  const [state, setState] = useState(readSaved)
  const [card, setCard] = useState(EMPTY_CARD) // memory only
  // Set for a moment after an order is placed, so checkout can hand over to the confirmation page
  // instead of bouncing to the (now empty) basket
  const [placedOrderId, setPlacedOrderId] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage blocked: checkout still works for this visit
    }
  }, [state])

  function update(changes) {
    setState((current) => ({ ...current, ...changes }))
  }

  // After an order: forget the card and one-off choices, keep the address the shopper typed
  function finishOrder(orderId) {
    setPlacedOrderId(orderId)
    setCard(EMPTY_CARD)
    setState((current) => ({ ...INITIAL, newAddress: current.newAddress, addressChoice: current.addressChoice }))
  }

  // Used by the study toolkit: every task starts from a fresh checkout
  function resetAll() {
    setState(INITIAL)
    setCard(EMPTY_CARD)
    setPlacedOrderId(null)
  }

  const address = state.addressChoice === 'saved' ? SAVED_ADDRESS : state.newAddress

  return (
    <CheckoutContext.Provider
      value={{
        ...state, address, card, setCard, update, finishOrder, resetAll,
        placedOrderId, acknowledgeOrder: () => setPlacedOrderId(null),
      }}
    >
      {children}
    </CheckoutContext.Provider>
  )
}
