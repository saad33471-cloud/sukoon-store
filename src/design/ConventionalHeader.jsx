// Conventional header, copying a common e-commerce pattern:
// logo, a small search box with a 🔍 button, "Categories ▾" and "Account ▾" menus that open on
// HOVER (My orders is inside Account), and an icon basket with a small count bubble.
// No text-size control and no visible phone number (help is the chat bubble instead).
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/catalogue.js'

function HoverMenu({ label, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="conv-menu" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" className="conv-menu__button" aria-expanded={open}>{label} ▾</button>
      {open && <div className="conv-menu__panel" onClick={() => setOpen(false)}>{children}</div>}
    </div>
  )
}

export default function ConventionalHeader({ basketCount = 0 }) {
  const [text, setText] = useState('')
  const navigate = useNavigate()

  function search(event) {
    event.preventDefault()
    if (text.trim()) navigate(`/search?q=${encodeURIComponent(text.trim())}`)
  }

  return (
    <header className="conv-header">
      <div className="container conv-header__row">
        <Link to="/" className="conv-header__logo">Sukoon<span>Store</span></Link>

        <HoverMenu label="Categories">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to={`/category/${c.slug}`}>{c.name}</Link>
          ))}
        </HoverMenu>

        <form role="search" className="conv-header__search" onSubmit={search}>
          <input
            type="search"
            aria-label="Search"
            placeholder="Search in Sukoon Store"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" aria-label="Search">🔍</button>
        </form>

        <HoverMenu label="👤 Account">
          <Link to="/orders">My orders</Link>
          <Link to="/help">Help centre</Link>
        </HoverMenu>

        <Link to="/basket" className="conv-header__basket" aria-label={`Basket, ${basketCount} items`} title="Basket">
          🛒{basketCount > 0 && <span className="conv-header__count">{basketCount}</span>}
        </Link>
      </div>
    </header>
  )
}
