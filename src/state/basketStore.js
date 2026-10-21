// The basket's shared "channel" and the hook pages use to read it.
// The provider that fills it lives in BasketContext.jsx.
import { createContext, useContext } from 'react'

export const BasketContext = createContext(null)

export function useBasket() {
  const basket = useContext(BasketContext)
  if (!basket) throw new Error('useBasket must be used inside <BasketProvider>')
  return basket
}
