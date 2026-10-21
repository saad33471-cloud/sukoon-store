// Step 2 of 4: Where should we send your order? (strategy §4, adapted for Pakistan)
// - Returning customer: the saved address is a big card, already chosen. "Use a different address" below it.
// - New address: City (list) → Area/sector → House and street → Nearby landmark → Mobile number.
//   Postcodes are not used for delivery in Pakistan; riders rely on landmarks and call the mobile number.
// - Delivery speed: 2 choices with real dates, Standard already chosen.
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useCheckout } from '../../state/checkoutStore.js'
import { useBasket } from '../../state/basketStore.js'
import { SAVED_ADDRESS, CITIES } from '../../data/savedAddress.js'
import { orderTotals, deliveryFee, deliveryDate, DELIVERY_OPTIONS } from '../../utils/orderMaths.js'
import { validateAddress, formatMobile } from '../../utils/validation.js'
import { formatDate } from '../../utils/dates.js'
import { formatPrice } from '../../utils/format.js'
import { CHECKOUT_STEPS } from '../../utils/checkoutSteps.js'
import { useValidation } from '../../hooks/useValidation.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'
import StepIndicator from '../../components/StepIndicator.jsx'
import RadioCard from '../../components/RadioCard.jsx'
import AddressBlock from '../../components/AddressBlock.jsx'
import ErrorSummary from '../../components/ErrorSummary.jsx'
import CheckoutActions from '../../components/CheckoutActions.jsx'
import { TextField, SelectField } from '../../components/FormFields.jsx'

export default function Delivery() {
  usePageTitle('Delivery – step 2 of 4')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const cameFromReview = params.get('from') === 'review'

  const { items } = useBasket()
  const { addressChoice, newAddress, speed, update } = useCheckout()
  const totals = orderTotals(items, speed)

  const usingNew = addressChoice === 'new'
  // Only check the form when the shopper is typing a new address
  const form = useValidation(newAddress, (a) => (usingNew ? validateAddress(a) : {}))

  function setField(field, value) {
    update({ newAddress: { ...newAddress, [field]: value } })
  }

  function handleContinue() {
    if (form.submit()) navigate(cameFromReview ? '/checkout/review' : '/checkout/payment')
  }

  // Shared props for each address field: value, change, blur, error
  const field = (name, extra = {}) => ({
    id: name,
    value: newAddress[name],
    onChange: (v) => setField(name, v),
    onBlur: () => form.touch(name),
    error: form.errors[name],
    ...extra,
  })

  return (
    <>
      <StepIndicator steps={CHECKOUT_STEPS} current={1} title="Where should we send your order?" />
      <ErrorSummary errors={form.errors} attempts={form.attempts} />

      <fieldset className="choice-group">
        <legend className="choice-group__legend">Delivery address</legend>
        <RadioCard
          name="address"
          value="saved"
          checked={!usingNew}
          onChange={() => update({ addressChoice: 'saved' })}
          title="Send to my saved address"
        >
          <AddressBlock address={SAVED_ADDRESS} />
        </RadioCard>
        <RadioCard
          name="address"
          value="new"
          checked={usingNew}
          onChange={() => update({ addressChoice: 'new' })}
          title="Use a different address"
        />
      </fieldset>

      {usingNew && (
        <div className="form-panel">
          <h2>New address</h2>
          <TextField {...field('name')} label="Full name of the person receiving it" autoComplete="name" />
          <SelectField
            {...field('city')}
            label="City"
            placeholder="Choose your city"
            options={[...CITIES.map((c) => ({ value: c, label: c })), { value: 'other', label: 'Other city' }]}
          />
          {newAddress.city === 'other' && (
            <TextField {...field('otherCity')} label="City name" width="medium" autoComplete="address-level2" />
          )}
          <TextField {...field('area')} label="Area or sector" hint='For example "Model Town" or "G-9/2"' />
          <TextField {...field('street')} label="House number and street" autoComplete="address-line1" />
          <TextField
            {...field('landmark')}
            label="Nearby landmark"
            optional
            hint='For example "Near Jamia Masjid" or "Opposite the bakery". This helps the rider find you.'
          />
          <TextField
            {...field('phone', { onChange: (v) => setField('phone', formatMobile(v)) })}
            label="Mobile number"
            hint="The rider will call this number when they arrive."
            inputMode="numeric"
            autoComplete="tel"
            width="medium"
            placeholder="03XX-XXXXXXX"
          />
        </div>
      )}

      <fieldset className="choice-group">
        <legend className="choice-group__legend">When should it arrive?</legend>
        {DELIVERY_OPTIONS.map((option) => {
          const fee = deliveryFee(option.id, totals.subtotal)
          return (
            <RadioCard
              key={option.id}
              name="speed"
              value={option.id}
              checked={speed === option.id}
              onChange={(v) => update({ speed: v })}
              title={`${option.label}: arrives ${formatDate(deliveryDate(option.id))}`}
            >
              <span className="radio-card__price">{fee === 0 ? 'Free' : formatPrice(fee)}</span>
            </RadioCard>
          )
        })}
      </fieldset>

      <CheckoutActions
        backTo={cameFromReview ? '/checkout/review' : '/basket'}
        backLabel={cameFromReview ? 'Back to check your order' : 'Back to basket'}
        continueLabel={cameFromReview ? 'Save and go back to check your order' : 'Continue to payment'}
        onContinue={handleContinue}
        totals={totals}
      />
    </>
  )
}
