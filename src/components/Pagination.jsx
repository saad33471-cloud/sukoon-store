// Numbered pages instead of infinite scroll (strategy §2), so users can always say "I was on page 2".
// Pages are real links (?page=2), so the browser Back button returns to the same page.
import { Link } from 'react-router-dom'

export default function Pagination({ currentPage, pageCount, makeHref }) {
  if (pageCount <= 1) return null

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)

  return (
    <nav aria-label="Pages" className="pagination">
      {currentPage > 1 && (
        <Link className="btn btn--secondary" to={makeHref(currentPage - 1)}>← Previous page</Link>
      )}
      {pages.map((page) =>
        page === currentPage ? (
          <span key={page} className="btn btn--primary" aria-current="page">
            <span className="visually-hidden">Page </span>{page}
          </span>
        ) : (
          <Link key={page} className="btn btn--secondary" to={makeHref(page)}>
            <span className="visually-hidden">Page </span>{page}
          </Link>
        ),
      )}
      {currentPage < pageCount && (
        <Link className="btn btn--secondary" to={makeHref(currentPage + 1)}>Next page →</Link>
      )}
    </nav>
  )
}

