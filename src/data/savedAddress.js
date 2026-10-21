// The demo shopper's saved address (a fictional person), matching the mock order history.
// Strategy §4: a returning customer sees "Send to this address" instead of retyping everything.

export const SAVED_ADDRESS = {
  name: 'Saleem Ahmed',
  phone: '0300-1234567',
  city: 'Lahore',
  otherCity: '',
  area: 'Model Town, Block C',
  street: 'House 42, Street 7',
  landmark: 'Near the park gate',
}

// Biggest cities first; anything else via "Other city"
export const CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
  'Peshawar', 'Quetta', 'Hyderabad', 'Gujranwala', 'Sialkot',
]

export const EMPTY_ADDRESS = { name: '', phone: '', city: '', otherCity: '', area: '', street: '', landmark: '' }

export function cityName(address) {
  return address.city === 'other' ? address.otherCity : address.city
}
