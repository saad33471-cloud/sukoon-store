// Shown for any address that does not exist. Always offers a way back (no dead ends).
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <>
      <h1>Sorry, we can't find that page</h1>
      <p><Link to="/">Go back to the shop</Link></p>
    </>
  )
}
