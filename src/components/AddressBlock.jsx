// An address written out the way it would appear on an envelope.
import { cityName } from '../data/savedAddress.js'

export default function AddressBlock({ address }) {
  return (
    <address className="address-block">
      <strong>{address.name}</strong>
      <br />
      {address.street}
      <br />
      {address.area}, {cityName(address)}
      {address.landmark && (
        <>
          <br />
          {address.landmark}
        </>
      )}
      <br />
      Mobile: {address.phone}
    </address>
  )
}
