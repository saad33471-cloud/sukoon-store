// Big search box with a visible "Search" button (strategy §2: not just a 🔍 icon).
// While typing, up to 5 matching products appear BELOW the box as a normal list of links,
// not a floating dropdown that disappears if the mouse slips.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { suggestProducts } from '../utils/search.js'
import Button from './Button.jsx'

export default function SearchBox({ initialQuery = '', showSuggestions = true }) {
  const [text, setText] = useState(initialQuery)
  const navigate = useNavigate()
  const suggestions = showSuggestions && text !== initialQuery ? suggestProducts(text) : []

  function handleSubmit(event) {
    event.preventDefault()
    const query = text.trim()
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="search">
      <form role="search" onSubmit={handleSubmit} className="search__form">
        <label htmlFor="search-input" className="search__label">What are you looking for?</label>
        <div className="search__row">
          <input
            id="search-input"
            type="search"
            className="search__input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="For example: rice, chai, soap"
            autoComplete="off"
          />
          <Button type="submit">Search</Button>
        </div>
      </form>

      {suggestions.length > 0 && (
        <div className="search__suggestions">
          <p className="search__suggestions-title">Suggestions:</p>
          <ul>
            {suggestions.map((p) => (
              <li key={p.id}>
                <Link to={`/product/${p.id}`}>
                  {p.name}, {p.size}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
