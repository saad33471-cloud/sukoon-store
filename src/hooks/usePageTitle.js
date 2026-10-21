// Sets the browser tab title for each page ("Basmati rice – Sukoon Store").
// Helps orientation, screen readers announce it, and study logs can record which page was open.
import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} – Sukoon Store` : 'Sukoon Store'
  }, [title])
}
