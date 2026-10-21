// Start every new page at the top, including a new results page (?page=2) or a new search.
// Without this the browser keeps the old scroll position, and a user can land halfway down
// a new page without seeing its heading.
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function useScrollToTop() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search])
}
