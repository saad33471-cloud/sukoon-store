// Step 3 of 4: How would you like to pay?
// - Cash on Delivery first and already chosen: the most common and most trusted way to pay for
//   online orders in Pakistan, and it needs no typing at all (fewest fields = lowest load).
// - Card and mobile wallet (JazzCash / Easypaisa) are alternatives below it.
// ALL PAYMENTS ARE MOCKED: nothing is sent anywhere. In the study, give participants a test card number.
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useCheckout } from '../../state/checkoutStore.js'
import { useBasket } from '../../state/basketStore.js'
import { orderTotals } from '../../utils/orderMaths.js'
import { formatPrice } from '../../utils/format.js'
import {
  validateCard, validateWallet, validateAddress,
  formatCardNumber, formatExpiry, formatMobile, digitsOnly,
} from '../../utils/validation.js'
import { CHECKOUT_STEPS } from '../../utils/checkoutSteps.js'
import { useValidation } from '../../hooks/useValidation.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import StepIndicator from '../../components/StepIndicator.jsx'
import RadioCard from '../../components/RadioCard.jsx'
import ErrorSummary from '../../components/ErrorSummary.jsx'
import CheckoutActions from '../../components/CheckoutActions.jsx'
import { TextField } from '../../components/FormFields.jsx'

const NO_ERRORS = () => ({})

export default function Payment() {
  usePageTitle('Payment – step 3 of 4')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const cameFromReview = params.get('from') === 'review'

  const { items } = useBasket()
  const { paymentMethod, wallet, card, setCard, address, speed, update } = useCheckout()
  const totals = orderTotals(items, speed)

  const cardForm = useValidation(card, paymentMethod === 'card' ? validateCard : NO_ERRORS)
  const walletForm = useValidation(wallet, paymentMethod === 'wallet' ? validateWallet : NO_ERRORS)
  const activeForm = paymentMethod === 'card' ? cardForm : walletForm

  // Can't pay before saying where to deliver (e.g. someone typed this page's address directly)
  if (Object.keys(validateAddress(address)).length > 0) return <Navigate to="/checkout/delivery" replace />

  function handleContinue() {
    const ok = paymentMethod === 'cod' ? true : activeForm.submit()
    if (ok) navigate('/checkout/review')
  }

  const cardField = (name, format = (v) => v) => ({
    id: `card-${name}`,
    value: card[name],
    onChange: (v) => setCard({ ...card, [name]: format(v) }),
    onBlur: () => cardForm.touch(name),
    error: cardForm.errors[name],
  })

  return (
    <>
      <StepIndicator steps={CHECKOUT_STEPS} current={2} title="How would you like to pay?" />
      {paymentMethod !== 'cod' && (
        <ErrorSummary
          errors={activeForm.errors}
          attempts={activeForm.attempts}
          fieldIdPrefix={paymentMethod === 'card' ? 'card-' : 'wallet-'}
        />
      )}

      <fieldset className="choice-group">
        <legend className="choice-group__legend">Choose one way to pay</legend>

        <RadioCard
          name="payment"
          value="cod"
          checked={paymentMethod === 'cod'}
          onChange={(v) => update({ paymentMethod: v })}
          title="Cash on Delivery"
        >
          <span>
            Pay the rider in cash when your order arrives. Please keep{' '}
            <strong>{formatPrice(totals.total)}</strong> ready.
          </span>
        </RadioCard>

        <RadioCard
          name="payment"
          value="wallet"
          checked={paymentMethod === 'wallet'}
          onChange={(v) => update({ paymentMethod: v })}
          title="JazzCash or Easypaisa"
        >
          <span>Pay from your mobile account. You will get a message on your phone to approve it.</span>
        </RadioCard>

        <RadioCard
          name="payment"
          value="card"
          checked={paymentMethod === 'card'}
          onChange={(v) => update({ paymentMethod: v })}
          title="Debit or credit card"
        />
      </fieldset>

      {paymentMethod === 'wallet' && (
        <div className="form-panel">
          <h2>Your mobile account</h2>
          <fieldset className="choice-group choice-group--inline">
            <legend className="choice-group__legend">Which one do you use?</legend>
            {[['jazzcash', 'JazzCash'], ['easypaisa', 'Easypaisa']].map(([value, label]) => (
              <RadioCard
                key={value}
                name="wallet-provider"
                value={value}
                checked={wallet.provider === value}
                onChange={(v) => update({ wallet: { ...wallet, provider: v } })}
                title={label}
              />
            ))}
          </fieldset>
          <TextField
            id="wallet-phone"
            label="Mobile number of the account"
            inputMode="numeric"
            autoComplete="tel"
            width="medium"
            placeholder="03XX-XXXXXXX"
            value={wallet.phone}
            onChange={(v) => update({ wallet: { ...wallet, phone: formatMobile(v) } })}
            onBlur={() => walletForm.touch('phone')}
            error={walletForm.errors.phone}
          />
          {/* Shortcut: reuse the delivery mobile number instead of typing it again */}
          {!wallet.phone && digitsOnly(address.phone).length === 11 && (
            <button
              type="button"
              className="btn btn--quiet"
              onClick={() => update({ wallet: { ...wallet, phone: address.phone } })}
            >
              Use my delivery number ({address.phone})
            </button>
          )}
        </div>
      )}

      {paymentMethod === 'card' && (
        <div className="form-panel">
          <h2>Your card</h2>
          <TextField
            {...cardField('number', formatCardNumber)}
            label="Card number"
            hint="The long number on the front of your card."
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 5678 9012 3456"
          />
          <div className="field-row">
            <TextField
              {...cardField('expiry', formatExpiry)}
              label="Expiry date"
              hint="Month / year"
              inputMode="numeric"
              autoComplete="cc-exp"
              width="short"
              placeholder="MM/YY"
            />
            <TextField
              {...cardField('cvc', (v) => digitsOnly(v).slice(0, 3))}
              label="Security code"
              hint="The 3 numbers on the back of your card."
              inputMode="numeric"
              autoComplete="cc-csc"
              width="short"
            />
          </div>
          <TextField {...cardField('name')} label="Name on the card" autoComplete="cc-name" />
          <p className="field__hint">Your card details are not saved.</p>
        </div>
      )}

      <CheckoutActions
        backTo={cameFromReview ? '/checkout/review' : '/checkout/delivery'}
        backLabel={cameFromReview ? 'Back to check your order' : 'Back to delivery'}
        continueLabel="Continue to check your order"
        onContinue={handleContinue}
        totals={totals}
      />
    </>
  )
}
