// A big clickable card containing a radio button (strategy §4: large radio cards for choices).
// The whole card is the click target, and the chosen one gets a thick border AND a ✓, not just colour.
export default function RadioCard({ name, value, checked, onChange, title, children }) {
  return (
    <label className={`radio-card${checked ? ' radio-card--checked' : ''}`}>
      <input
        type="radio"
        className="radio-card__input"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
      />
      <span className="radio-card__body">
        <span className="radio-card__title">
          {title}
          {checked && <span className="radio-card__tick" aria-hidden="true"> ✓ Chosen</span>}
        </span>
        {children}
      </span>
    </label>
  )
}
