// When Continue is pressed with mistakes, this box appears at the top listing each one,
// and keyboard/screen-reader focus moves to it. Each item links straight to the field to fix.
// errors: { fieldId: message }, attempts: changes on every Continue press
import { useEffect, useRef } from 'react'

export default function ErrorSummary({ errors, attempts, fieldIdPrefix = '' }) {
  const ref = useRef(null)
  const entries = Object.entries(errors)

  useEffect(() => {
    if (attempts > 0 && ref.current) {
      ref.current.focus()
      ref.current.scrollIntoView({ block: 'start' })
    }
  }, [attempts])

  if (attempts === 0 || entries.length === 0) return null

  return (
    <div className="error-summary" role="alert" tabIndex={-1} ref={ref}>
      <h2 className="error-summary__title">
        <span aria-hidden="true">⚠ </span>
        Please check {entries.length === 1 ? 'one thing' : `${entries.length} things`}:
      </h2>
      <ul>
        {entries.map(([field, message]) => (
          <li key={field}>
            <a href={`#${fieldIdPrefix}${field}`}>{message}</a>
          </li>
        ))}
      </ul>
    </div>
  )
}
