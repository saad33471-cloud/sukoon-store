// The frame around checkout steps 2–4 (strategy §4 "global checkout frame"):
// logo, help phone number and text size stay; the main navigation is hidden so the shopper
// stays on one task.
// - Just placed an order? Go to its confirmation page (replace: Back cannot re-submit the order).
// - Basket empty? There is nothing to check out, so go back to the basket.
import { Navigate, Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import StudyTaskBar from '../study/StudyTaskBar.jsx'
import GestureHint from '../gestures/GestureHint.jsx'
import { useGestures } from '../gestures/gestureStore.js'
import ConventionalHeader from '../design/ConventionalHeader.jsx'
import ConventionalExtras from '../design/ConventionalExtras.jsx'
import { useFeature } from '../design/designStore.js'
import { useBasket } from '../state/basketStore.js'
import { useCheckout } from '../state/checkoutStore.js'
import { useScrollToTop } from '../hooks/useScrollToTop.js'

export default function CheckoutLayout() {
  const { count } = useBasket()
  const { placedOrderId } = useCheckout()
  const conventionalNav = useFeature('iconNav')
  const { canGoBack } = useGestures()
  useScrollToTop()

  if (placedOrderId) return <Navigate to={`/orders/${placedOrderId}`} replace state={{ justPlaced: true }} />
  if (count === 0) return <Navigate to="/basket" replace />

  return (
    <>
      {conventionalNav ? <ConventionalHeader basketCount={count} /> : <Header minimal />}
      <main className="container checkout" id="main">
        <GestureHint id="back" when={canGoBack} />
        <Outlet />
      </main>
      <ConventionalExtras />
      <StudyTaskBar />
    </>
  )
}
