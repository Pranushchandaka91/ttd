import { detectKind, normalise } from './search-kind'

describe('detectKind', () => {
  it.each([
    ['900000000001', 'aadhaar'],
    ['9000 0000 0001', 'aadhaar'],
    ['9000-0000-0001', 'aadhaar'],
    ['9876543210', 'phone'],
    ['98765 43210', 'phone'],
    ['Alpha Reddy', 'name'],
    ['12345', 'name'],
    ['', 'name'],
  ])('%s is %s', (input, kind) => expect(detectKind(input)).toBe(kind))
  it('cleans numbers and trims names', () => {
    expect(normalise('9000 0000 0001', 'aadhaar')).toBe('900000000001')
    expect(normalise('  Alpha ', 'name')).toBe('Alpha')
  })
})
