// Which design is showing ('low-load' or 'conventional'), and helpers to check single features.
// The provider that decides this lives in DesignProvider.jsx.
import { createContext, useContext } from 'react'
import { CONVENTIONAL_FEATURES } from './features.js'

export const DesignContext = createContext({ design: 'low-load', visitKey: 'none', dismiss: () => {}, isDismissed: () => true })

export function useDesign() {
  return useContext(DesignContext)
}

// true when the conventional store is showing AND this feature is switched on
export function useFeature(name) {
  const { design } = useContext(DesignContext)
  return design === 'conventional' && CONVENTIONAL_FEATURES[name] === true
}

// The preview choice, used outside study tasks (set from the researcher menu)
const PREVIEW_KEY = 'sukoon-design-preview'

export function readPreviewDesign() {
  try {
    return localStorage.getItem(PREVIEW_KEY) === 'conventional' ? 'conventional' : 'low-load'
  } catch {
    return 'low-load'
  }
}

export function writePreviewDesign(design) {
  try {
    localStorage.setItem(PREVIEW_KEY, design)
  } catch {
    // ignore
  }
}
