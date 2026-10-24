// The gestures' shared "channel" and the hook components use to read it.
// The provider that fills it lives in GestureProvider.jsx.
import { createContext, useContext } from 'react'

export const GestureContext = createContext({
  touchSeen: false,
  canGoBack: false,
  isHintSeen: () => true,
  markHintSeen: () => {},
})

export function useGestures() {
  return useContext(GestureContext)
}
