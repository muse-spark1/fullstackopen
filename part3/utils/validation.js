// Phone number rules (exercise 3.20):
// - at least 8 characters long
// - two parts separated by '-', the first part 2 or 3 digits,
//   the second part consists of digits only
const isValidPhoneNumber = (number) => {
  if (typeof number !== 'string' || number.length < 8) {
    return false
  }
  return /^\d{2,3}-\d+$/.test(number)
}

// Returns an error message string, or null when the input is acceptable.
// Name length / number format are also enforced by the Mongoose schema
// (exercises 3.19-3.20); this covers the missing-field cases (3.6).
const validatePersonInput = (body) => {
  if (!body || !body.name || !body.number) {
    return 'name or number missing'
  }
  if (typeof body.name !== 'string' || body.name.trim().length < 3) {
    return 'name must be at least 3 characters long'
  }
  if (!isValidPhoneNumber(body.number)) {
    return 'number is not a valid phone number'
  }
  return null
}

module.exports = { isValidPhoneNumber, validatePersonInput }
