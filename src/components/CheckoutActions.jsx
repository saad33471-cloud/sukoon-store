// The bottom of every checkout step (strategy §4 wireframe):
//   [ ← Back ]                         [ Continue to payment ]
//   Your order: 3 items · Rs 4,965 total (includes delivery)
// Button labels say where you are going, and the running total is always visible.
import Button from './Button.jsx'
import { formatPrice } from '../utils/format.js'

export default function CheckoutActions({ backTo, backLabel, continueLabel, onContinue, busy, busyLabel, totals }) {
  return (
    <div className="checkout-actions">
      <div className="checkout-actions__buttons">
        {backTo && (
          <Button variant="secondary" to={backTo}>← {backLabel}</Button>
        )}
        <Button onClick={onContinue} busy={busy} busyLabel={busyLabel} className="checkout-actions__continue">
          {continueLabel}
        </Button>
      </div>
      {totals && (
        <p className="checkout-actions__summary">
          Your order: {totals.count} {totals.count === 1 ? 'item' : 'items'} ·{' '}
          <strong>{formatPrice(totals.total)} total</strong> (includes delivery)
        </p>
      )}
    </div>
  )
}
