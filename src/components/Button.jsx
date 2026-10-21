// The one button used everywhere, so every action looks and behaves the same (consistency principle).
//
// Variants:
//   primary   - filled accent colour. Use ONE per screen, for the main action (strategy §1).
//   secondary - outlined. For other actions, e.g. "Back".
//   quiet     - underlined text, but still a full-size click target. For small actions like "Remove" or "Change".
//
// Pass `to` to make it a link to another page; otherwise it is a normal <button>.
// Pass `busy` + `busyLabel` to show progress ("Adding…") and block double clicks (strategy §1: feedback within 1 s).
import { Link } from 'react-router-dom'
import './Button.css'

export default function Button({
  variant = 'primary',
  to,
  fullWidth = false,
  busy = false,
  busyLabel = 'Please wait…',
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = ['btn', `btn--${variant}`, fullWidth && 'btn--full', className]
    .filter(Boolean)
    .join(' ')

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...rest}
    >
      {busy ? busyLabel : children}
    </button>
  )
}
