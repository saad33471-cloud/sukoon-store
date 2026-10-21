// [ − ]  2  [ + ]  - big buttons instead of a tiny dropdown or typing a number (strategy §4).
// Reused on the product page now and in the basket in Phase 4.
export default function QuantityStepper({ value, onChange, min = 1, max = 20, label = 'Quantity' }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="btn btn--secondary stepper__btn"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`One less: ${label}`}
      >
        −
      </button>
      {/* aria-live announces the new number to screen-reader users when it changes */}
      <output className="stepper__value" aria-live="polite">{value}</output>
      <button
        type="button"
        className="btn btn--secondary stepper__btn"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`One more: ${label}`}
      >
        +
      </button>
    </div>
  )
}
