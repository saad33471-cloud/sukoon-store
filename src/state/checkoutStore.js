// The checkout's shared "channel" and the hook the checkout steps use to read it.
// The provider that fills it lives in CheckoutContext.jsx.
import { createContext, useContext } from 'react'

export const CheckoutContext = createContext(null)

export function useCheckout() {
  const checkout = useContext(CheckoutContext)
  if (!checkout) throw new Error('useCheckout must be used inside <CheckoutProvider>')
  return checkout
}
