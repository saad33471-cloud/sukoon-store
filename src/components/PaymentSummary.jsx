// One line describing how the order is paid, used on the review and confirmation pages.
import { formatPrice } from '../utils/format.js'

// delivered: the order has arrived, so a cash order is already paid
export default function PaymentSummary({ method, total, wallet, cardLast4, delivered = false }) {
  if (method === 'card') return <p>Debit or credit card{cardLast4 ? ` ending ${cardLast4}` : ''}</p>
  if (method === 'wallet') {
    return <p>{wallet?.provider === 'easypaisa' ? 'Easypaisa' : 'JazzCash'} account {wallet?.phone}</p>
  }
  if (delivered) return <p>Paid {formatPrice(total)} in cash on delivery.</p>
  return (
    <p>
      <strong>Cash on Delivery.</strong> Please keep {formatPrice(total)} ready for the rider.
    </p>
  )
}
