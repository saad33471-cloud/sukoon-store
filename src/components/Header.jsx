// Site header, identical on every page (consistency principle).
// Strategy §2: 5 navigation items, always visible, never hidden in a ☰ menu, no hover-only menus.
// Strategy §1: a visible phone number instead of a pop-up chat widget.
// Strategy §3: an on-page text size control.
import { NavLink, Link } from 'react-router-dom'
import { useTextSize, TEXT_SIZES } from '../hooks/useTextSize.js'
import './Header.css'

// minimal: during checkout the main navigation is hidden, so there are fewer ways to lose your place
export default function Header({ basketCount = 0, minimal = false }) {
  const [textSize, setTextSize] = useTextSize()

  const navItems = [
    { to: '/', label: 'Shop', end: true },
    { to: '/search', label: 'Search' },
    // The count is written in words inside the label, not as a tiny red bubble that is easy to miss
    { to: '/basket', label: basketCount > 0 ? `Basket (${basketCount})` : 'Basket' },
    { to: '/orders', label: 'My orders' },
    { to: '/help', label: 'Help' },
  ]

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" className="logo">Sukoon Store</Link>

        <div className="header-tools">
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
            Need help? Call <a href="tel:080012345">0800-12345</a>
          </p>
        </div>
      </div>

      {!minimal && (
      <nav aria-label="Main" className="container">
        <ul className="main-nav">
          {navItems.map((item) => (
            <li key={item.to}>
              {/* NavLink marks the current page with aria-current="page"; we fill it with colour so users always know where they are */}
              <NavLink to={item.to} end={item.end}>{item.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
      )}
    </header>
  )
}
