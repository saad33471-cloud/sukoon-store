// One product in a list. Strategy §2: only photo, name, price and ONE button.
// No ratings, badges, swatches, "compare" boxes or countdowns on the card.
//
// product: { id, name, size, price, image?, emoji? }
// quantityInBasket: how many are already in the basket (drives the lasting "✓ in your basket" message)
// onAdd: called when "Add to basket" is pressed
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import { formatPrice } from '../utils/format.js'
import './ProductCard.css'
import { useFeature } from '../design/designStore.js'
import { showToast } from '../design/toast.js'

export default function ProductCard({ product, quantityInBasket = 0, onAdd }) {
  const [busy, setBusy] = useState(false)
  const toastFeedback = useFeature('toastFeedback') // conventional: a 3-second toast instead

  async function handleAdd() {
    setBusy(true)
    try {
      await onAdd?.(product)
      if (toastFeedback) showToast(`✓ ${product.name} added to basket`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="product-card">
      {/* Photo and name are one big link, so there is a large target to open the product */}
      <Link to={`/product/${product.id}`} className="product-card__link">
        <div className="product-card__image">
          {product.image ? (
            <img src={product.image} alt="" />
          ) : (
            <span aria-hidden="true" className="product-card__emoji">{product.emoji ?? '🛒'}</span>
          )}
        </div>
        <h3 className="product-card__name">
          {product.name}{' '}
          {/* Pack size is part of the name: for groceries "which one?" depends on it */}
          <span className="product-card__size">{product.size}</span>
        </h3>
      </Link>

      <p className="product-card__price">{formatPrice(product.price)}</p>

      <Button fullWidth busy={busy} busyLabel="Adding…" onClick={handleAdd}>
        Add to basket
      </Button>

      {/* role="status" makes screen readers announce the change. The message stays (no 3-second toast). */}
      <p role="status" className="product-card__status">
        {quantityInBasket > 0 && !toastFeedback && (
          <span className="product-card__added">✓ {quantityInBasket} in your basket</span>
        )}
      </p>
    </article>
  )
}
