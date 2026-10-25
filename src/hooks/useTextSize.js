// On-page text size control (strategy §3: older users rarely know about browser zoom).
// All sizes in tokens.css are in rem, so changing the root font size scales the whole site.
import { useEffect, useState } from 'react'

// short: the label shown on phones, where the full words don't fit on one line
export const TEXT_SIZES = [
  { id: 'normal', label: 'Normal', short: 'A' },
  { id: 'large', label: 'Large', short: 'A+' },
  { id: 'largest', label: 'Largest', short: 'A++' },
]

const STORAGE_KEY = 'sukoon-text-size'

function readSaved() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return TEXT_SIZES.some((s) => s.id === saved) ? saved : 'normal'
  } catch {
    return 'normal' // storage can be blocked (private windows); the default still works
  }
}

export function useTextSize() {
  const [size, setSize] = useState(readSaved)

  useEffect(() => {
    document.documentElement.dataset.textSize = size
    try {
      localStorage.setItem(STORAGE_KEY, size)
    } catch {
      // ignore: the choice just won't be remembered next visit
    }
  }, [size])

  return [size, setSize]
}
