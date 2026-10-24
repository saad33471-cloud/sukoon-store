// Site header, identical on every page (consistency principle). Three layers, like familiar shops:
//   1. Thin dark strip: text size control (strategy §3) and the help phone number (strategy §1: no chat pop-ups)
//   2. Orange brand bar: logo, a BIG search box with a visible "Search" button (strategy §2), and the basket
//   3. White navigation row: Home, My orders, Help - always visible, never in a ☰ menu (strategy §2)
// minimal: during checkout only layers 1 and 2 (logo only) are shown, so there are fewer ways to lose your place.
import { useState } from 'react'
import { NavLink, Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTextSize, TEXT_SIZES } from '../hooks/useTextSize.js'
import Icon from './Icon.jsx'
import './Header.css'

// initialQuery: what was searched for, so the box keeps showing it on the results page
function HeaderSearch({ initialQuery }) {
  const [text, setText] = useState(initialQuery)
  const navigate = useNavigate()

  function submit(event) {
    event.preventDefault()
    const query = text.trim()
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <form role="search" className="header-search" onSubmit={submit}>
      <label htmlFor="header-search-input" className="visually-hidden">Search for a product</label>
      <input
        id="header-search-input"
        type="search"
        className="header-search__input"
        placeholder="Search for rice, chai, soap…"
        autoComplete="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="header-search__button">
        <Icon name="search" /> Search
      </button>
    </form>
  )
}

export default function Header({ basketCount = 0, minimal = false }) {
  const [textSize, setTextSize] = useTextSize()
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="container utility-bar__row">
          <div className="text-size" role="group" aria-labelledby="text-size-label">
            <span id="text-size-label">Text size:</span>
            {TEXT_SIZES.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`text-size__btn text-size__btn--${option.id}`}
                aria-pressed={textSize === option.id}
                onClick={() => setTextSize(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="help-line">
            <Icon name="phone" size={20} /> Need help? Call <a href="tel:080012345">0800-12345</a>
          </p>
        </div>
      </div>

      <div className="brand-bar">
        <div className="container brand-bar__row">
          <Link to="/" className="logo" aria-label="Sukoon Store, home">
            <span className="logo__mark" aria-hidden="true"><Icon name="basket" size={26} /></span>
            <span className="logo__text">Sukoon<span className="logo__thin">Store</span></span>
          </Link>
          {!minimal && <HeaderSearch key={query} initialQuery={query} />}
          {!minimal && (
            <Link to="/basket" className="brand-bar__basket">
              <Icon name="basket" size={28} />
              {/* The count is written in words inside the label, not as a tiny red bubble that is easy to miss */}
              <span>Basket{basketCount > 0 ? ` (${basketCount})` : ''}</span>
            </Link>
          )}
        </div>
      </div>

      {!minimal && (
        <nav aria-label="Main" className="main-nav-bar">
          <ul className="container main-nav">
            <li><NavLink to="/" end><Icon name="home" /> Home</NavLink></li>
            <li><NavLink to="/orders"><Icon name="orders" /> My orders</NavLink></li>
            <li><NavLink to="/help"><Icon name="help" /> Help</NavLink></li>
          </ul>
        </nav>
      )}
    </header>
  )
}
