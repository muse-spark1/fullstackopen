const { test, describe } = require('node:test')
const assert = require('node:assert')
const { isValidPhoneNumber, validatePersonInput } = require('../utils/validation')

describe('phone number validation (3.20)', () => {
  test('accepts 2-digit and 3-digit prefixes', () => {
    assert.strictEqual(isValidPhoneNumber('09-123456'), true)
    assert.strictEqual(isValidPhoneNumber('040-123456'), true)
    assert.strictEqual(isValidPhoneNumber('12-34567'), true) // exactly 8 chars
  })

  test('rejects numbers that are too short', () => {
    assert.strictEqual(isValidPhoneNumber('09-1234'), false)
    assert.strictEqual(isValidPhoneNumber('040-12'), false)
  })

  test('rejects wrong prefix lengths and non-digits', () => {
    assert.strictEqual(isValidPhoneNumber('1-1234567'), false)
    assert.strictEqual(isValidPhoneNumber('1234-123456'), false)
    assert.strictEqual(isValidPhoneNumber('040123456'), false)
    assert.strictEqual(isValidPhoneNumber('040-12345a'), false)
    assert.strictEqual(isValidPhoneNumber(undefined), false)
  })
})

describe('person input validation (3.6, 3.19)', () => {
  test('accepts a valid person', () => {
    assert.strictEqual(
      validatePersonInput({ name: 'Arto Hellas', number: '040-123456' }),
      null
    )
  })

  test('rejects missing name or number', () => {
    assert.strictEqual(validatePersonInput({ number: '040-123456' }), 'name or number missing')
    assert.strictEqual(validatePersonInput({ name: 'Arto Hellas' }), 'name or number missing')
    assert.strictEqual(validatePersonInput({}), 'name or number missing')
  })

  test('rejects names shorter than 3 characters', () => {
    assert.match(
      validatePersonInput({ name: 'Al', number: '040-123456' }),
      /at least 3 characters/
    )
  })

  test('rejects invalid numbers', () => {
    assert.match(
      validatePersonInput({ name: 'Arto Hellas', number: '12345' }),
      /not a valid phone number/
    )
  })
})
