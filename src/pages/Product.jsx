// Product page: breadcrumb, big picture, name, size, price, plain description, then ONE buying box:
// quantity [ − ] 1 [ + ] and "Add to basket". After adding, a lasting confirmation with a link to the basket.
// No "you may also like" rail, ratings or urgency messages (strategy §1).
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct, getCategory } from '../data/catalogue.js'
import { useBasket } from '../state/basketStore.js'
import { formatPrice } from '../utils/format.js'
import Breadcrumb from '../components/Breadcrumb.jsx'
import Button from '../components/Button.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import ProductGallery from '../components/ProductGallery.jsx'
import NotFound from './NotFound.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useFeature } from '../design/designStore.js'
import { showToast } from '../design/toast.js'
import { useSpeak } from '../hooks/useSpokenFeedback.js'

export default function Product() {
  const { id } = useParams()
  const product = getProduct(id)
  usePageTitle(product ? product.name : 'Page not found')

  const { items, add } = useBasket()
  const [quantity, setQuantity] = useState(1)
  const toastFeedback = useFeature('toastFeedback')
  const speak = useSpeak()

  if (!product) return <NotFound />

  const category = getCategory(product.category)
  const inBasket = items[product.id] ?? 0

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: category.name, to: `/category/${category.slug}` },
          { label: product.name },
        ]}
      />

      <div className="product-detail">
        <ProductGallery product={product} />

        <div>
          <h1>{product.name}</h1>
          <p className="product-detail__size">{product.size}</p>
          <p className="product-detail__price">{formatPrice(product.price)}</p>
          <p>{product.description}</p>

          <div className="product-detail__buy">
            <p className="product-detail__label" id="qty-label">How many?</p>
            <QuantityStepper value={quantity} onChange={setQuantity} label="Quantity" />
            <Button
              fullWidth
              onClick={() => {
                add(product.id, quantity)
                if (toastFeedback) showToast(`✓ ${quantity} × ${product.name} added to basket`)
                speak(`${quantity} ${product.name} added. You have ${inBasket + quantity} in your basket.`)
              }}
            >
              Add {quantity > 1 ? `${quantity} ` : ''}to basket · {formatPrice(product.price * quantity)}
            </Button>

            <div role="status">
              {inBasket > 0 && !toastFeedback && (
                <p className="product-detail__added">
                  ✓ You have {inBasket} in your basket. <Link to="/basket">Go to basket</Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
