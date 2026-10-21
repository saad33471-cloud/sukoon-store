// Search results. The search words live in the address (?q=rice), so Back returns to the same results.
// If nothing is found we never show a dead end: we offer the categories instead (paper: load rises
// when users "don't immediately find what they are looking for").
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { track } from '../study/track.js'
import { CATEGORIES } from '../data/catalogue.js'
import { searchProducts, matchCategories } from '../utils/search.js'
import SearchBox from '../components/SearchBox.jsx'
import ProductList from '../components/ProductList.jsx'
import Pagination from '../components/Pagination.jsx'
import { paginate, PAGE_SIZE, DENSE_PAGE_SIZE } from '../utils/paginate.js'
import { useFeature } from '../design/designStore.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Search() {
  const [params] = useSearchParams()
  const query = (params.get('q') ?? '').trim()
  const pageSize = useFeature('denseGrid') ? DENSE_PAGE_SIZE : PAGE_SIZE
  const headerSearch = useFeature('iconNav') // the conventional header has its own small search box
  usePageTitle(query ? `Search: ${query}` : 'Search')

  const results = query ? searchProducts(query) : []
  const categoryMatches = query ? matchCategories(query) : []

  // Report each search once (the ref stops React's development double-run counting it twice)
  const lastTracked = useRef(null)
  useEffect(() => {
    if (query && lastTracked.current !== query) {
      lastTracked.current = query
      track('search', { query, results: results.length })
    }
  }, [query, results.length])
  const { pageItems, currentPage, pageCount, from, to } = paginate(results, Number(params.get('page')) || 1, pageSize)

  return (
    <>
      <h1>{query ? `Results for "${query}"` : 'Search'}</h1>

      {/* key={query} resets the box when a new search loads */}
      {!headerSearch && <SearchBox key={query} initialQuery={query} />}

      {categoryMatches.length > 0 && (
        <p className="category-shortcut">
          Looking for a whole category?{' '}
          {categoryMatches.map((c) => (
            <Link key={c.slug} to={`/category/${c.slug}`} className="category-shortcut__link">
              <span aria-hidden="true">{c.emoji} </span>{c.name} →
            </Link>
          ))}
        </p>
      )}

      {query && results.length > 0 && (
        <>
          <p className="result-count" role="status">
            Showing {from}–{to} of {results.length} {results.length === 1 ? 'product' : 'products'}
          </p>
          <ProductList products={pageItems} label={`Results for ${query}`} />
          <Pagination
            currentPage={currentPage}
            pageCount={pageCount}
            makeHref={(page) => `/search?q=${encodeURIComponent(query)}&page=${page}`}
          />
        </>
      )}

      {query && results.length === 0 && (
        <div className="empty-state" role="status">
          <h2>Sorry, we found nothing for "{query}"</h2>
          <p>Try a shorter word, for example "rice" instead of "basmati rice 5 kg". Or look in a category:</p>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
          <p>Still stuck? Call us on <a href="tel:080012345">0800-12345</a> and we will help.</p>
        </div>
      )}
    </>
  )
}
