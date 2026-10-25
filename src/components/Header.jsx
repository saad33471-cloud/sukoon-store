// Site header, identical on every page (consistency principle). Two calm layers:
//   1. A thin, light strip: help phone number (strategy §1: no chat pop-ups) and the text size control (strategy §3)
//   2. One white bar: logo, a BIG search box with a visible "Search" button (strategy §2), the main
//      navigation (Home, My orders, Help - always visible, never in a ☰ menu) and the basket
// Orange is used only for actions (the Search button), so the header no longer shouts.
// minimal: during checkout only the logo is shown in the bar, so there are fewer ways to lose your place.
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
        placeholder="Rice, chai, soap…"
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
          <p className="help-line">
            <Icon name="phone" size={18} />
            <span className="help-line__long">Need help? Call</span>
            <span className="help-line__short">Help:</span>
            <a href="tel:080012345">0800-12345</a>
          </p>
          <div className="text-size" role="group" aria-labelledby="text-size-label">
            <span id="text-size-label">Text size</span>
            <span className="text-size__options">
              {TEXT_SIZES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`text-size__btn text-size__btn--${option.id}`}
                  aria-pressed={textSize === option.id}
                  aria-label={`${option.label} text`}
                  onClick={() => setTextSize(option.id)}
                >
                  <span className="text-size__long">{option.label}</span>
                  <span className="text-size__short" aria-hidden="true">{option.short}</span>
                </button>
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className="main-bar">
        <div className="container main-bar__row">
          <Link to="/" className="logo" aria-label="Sukoon Store, home">
            <span className="logo__mark" aria-hidden="true"><Icon name="basket" size={22} /></span>
            <span className="logo__text">Sukoon<span className="logo__thin">Store</span></span>
          </Link>
          {!minimal && <HeaderSearch key={query} initialQuery={query} />}
          {!minimal && (
            <nav aria-label="Main" className="main-nav-wrap">
              <ul className="main-nav">
                <li><NavLink to="/" end><Icon name="home" size={20} /> Home</NavLink></li>
                <li><NavLink to="/orders"><Icon name="orders" size={20} /> My orders</NavLink></li>
                <li><NavLink to="/help"><Icon name="help" size={20} /> Help</NavLink></li>
              </ul>
            </nav>
          )}
          {!minimal && (
            <Link to="/basket" className="header-basket">
              <Icon name="basket" size={22} />
              {/* The count is written in words inside the label, not as a tiny red bubble that is easy to miss */}
              <span>Basket{basketCount > 0 ? ` (${basketCount})` : ''}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
