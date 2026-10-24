// Conventional header, copying a common e-commerce pattern:
// logo, a small search box with a 🔍 button, "Categories ▾" and "Account ▾" drop-down menus
// (My orders is inside Account), and an icon basket with a small count bubble.
// No text-size control and no visible phone number (help is the chat bubble instead).
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/catalogue.js'

// Drop-down menu that behaves like shop websites do on each device:
// - mouse: opens while the pointer is over it (hover), as on a laptop
// - touch: tap to open, tap again or anywhere outside to close (tablets have no hover)
// The conventional store must stay USABLE on a tablet - a broken baseline would be an unfair comparison.
function DropMenu({ label, children }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const lastPointer = useRef('mouse')

  // Close when the user taps anywhere outside the menu
  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <div
      ref={menuRef}
      className="conv-menu"
      onPointerDown={(e) => { lastPointer.current = e.pointerType }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(true) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOpen(false) }}
    >
      <button
        type="button"
        className="conv-menu__button"
        aria-expanded={open}
        // A mouse click keeps a hover-opened menu open; a tap toggles it
        onClick={() => setOpen((isOpen) => (lastPointer.current === 'mouse' ? true : !isOpen))}
      >
        {label} ▾
      </button>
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

        <DropMenu label="Categories">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} to={`/category/${c.slug}`}>{c.name}</Link>
          ))}
        </DropMenu>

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

        <DropMenu label="👤 Account">
          <Link to="/orders">My orders</Link>
          <Link to="/help">Help centre</Link>
        </DropMenu>

        <Link to="/basket" className="conv-header__basket" aria-label={`Basket, ${basketCount} items`} title="Basket">
          🛒{basketCount > 0 && <span className="conv-header__count">{basketCount}</span>}
        </Link>
      </div>
    </header>
  )
}
