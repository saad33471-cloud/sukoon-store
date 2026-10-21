// When to show form errors (strategy §4: "validate on leaving each field, not on every keystroke").
// - A field's error appears once the user leaves that field (touch), or after they press Continue (submit).
// - Once visible, it updates as they type, so it disappears the moment the mistake is fixed.
import { useState } from 'react'
import { track } from '../study/track.js'

export function useValidation(values, validate) {
  const [touched, setTouched] = useState({})
  const [attempts, setAttempts] = useState(0)

  const allErrors = validate(values)
  const errors = Object.fromEntries(
    Object.entries(allErrors).filter(([field]) => attempts > 0 || touched[field]),
  )

  return {
    errors,
    attempts, // changes each time Continue is pressed: used to move focus to the error summary
    touch: (field) => {
      setTouched((t) => ({ ...t, [field]: true }))
      if (allErrors[field]) track('field_error', { field })
    },
    // Call when Continue is pressed. Returns true if everything is fine.
    submit: () => {
      setAttempts((n) => n + 1)
      const fields = Object.keys(allErrors)
      if (fields.length > 0) track('form_errors', { fields: fields.join(' ') })
      return fields.length === 0
    },
  }
}
