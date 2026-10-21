// Form checks with plain-language messages that say what is wrong AND how to fix it (strategy §4).

export function digitsOnly(text) {
  return text.replace(/\D/g, '')
}

// Mobile numbers in the familiar Pakistani format: 0300-1234567
export function formatMobile(raw) {
  const d = digitsOnly(raw).slice(0, 11)
  return d.length > 4 ? `${d.slice(0, 4)}-${d.slice(4)}` : d
}

function mobileError(value, missingMessage) {
  const digits = digitsOnly(value)
  if (digits.length === 0) return missingMessage
  if (!/^03\d{9}$/.test(digits)) {
    return `A mobile number has 11 digits and starts with 03, for example 0300-1234567. You wrote ${digits.length} digits.`
  }
  return null
}

export function validateAddress(a) {
  const errors = {}
  // Same order as the form, so the error summary reads top to bottom like the page
  if (!a.name.trim()) errors.name = 'Please write the name of the person receiving the order.'
  if (!a.city) errors.city = 'Please choose your city.'
  if (a.city === 'other' && !a.otherCity.trim()) errors.otherCity = 'Please write the name of your city.'
  if (!a.area.trim()) errors.area = 'Please write your area or sector, for example "Model Town" or "G-9/2".'
  if (!a.street.trim()) errors.street = 'Please write your house number and street.'
  const phone = mobileError(a.phone, 'Please write a mobile number, so the rider can call when they arrive.')
  if (phone) errors.phone = phone
  return errors
}

// Card number shown in groups of 4: "4242 4242 4242 4242"
export function formatCardNumber(raw) {
  return digitsOnly(raw).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
}

// Expiry typed as digits becomes "08/28"
export function formatExpiry(raw) {
  const d = digitsOnly(raw).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export function validateCard(c, today = new Date()) {
  const errors = {}
  const number = digitsOnly(c.number)
  if (number.length === 0) errors.number = 'Please write the long number on the front of your card.'
  else if (number.length !== 16) errors.number = `The card number should be 16 digits. You wrote ${number.length}.`

  const [mm, yy] = c.expiry.split('/').map(Number)
  if (!c.expiry) errors.expiry = 'Please write the expiry date, for example 08/28.'
  else if (!(mm >= 1 && mm <= 12) || !(yy >= 0) || c.expiry.length !== 5) {
    errors.expiry = 'Please write the expiry date as month/year, for example 08/28.'
  } else {
    const lastDay = new Date(2000 + yy, mm, 0) // last day of the expiry month
    if (lastDay < today) errors.expiry = 'This card has expired. Please use another card or pay in cash.'
  }

  if (!/^\d{3}$/.test(c.cvc)) errors.cvc = 'The security code is the 3 numbers on the back of your card.'
  if (!c.name.trim()) errors.name = 'Please write the name as it is printed on the card.'
  return errors
}

export function validateWallet(w) {
  const errors = {}
  const phone = mobileError(w.phone, 'Please write the mobile number of your JazzCash or Easypaisa account.')
  if (phone) errors.phone = phone
  return errors
}
