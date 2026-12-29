import { EMPTY, toInput, validate, type FormValues } from './request-form'

const base: FormValues = {
  ...EMPTY, personId: 'p1', cellNumber: '9000000000', darshanDate: '2026-12-31', darshanType: 'vip_break',
}
const TODAY = '2026-12-30'

describe('request form validation', () => {
  it('accepts a complete form for a listed person', () => expect(validate(base, TODAY)).toEqual({}))
  it('rejects a past darshan date but accepts today', () => {
    expect(validate({ ...base, darshanDate: '2026-12-29' }, TODAY).darshanDate).toMatch(/past/)
    expect(validate({ ...base, darshanDate: TODAY }, TODAY).darshanDate).toBeUndefined()
  })
  it('checks the accommodation range', () => {
    expect(validate({ ...base, accommodationFrom: '2027-01-05', accommodationTo: '2027-01-02' }, TODAY).accommodationTo).toMatch(/before/)
    expect(validate({ ...base, accommodationFrom: '2027-01-05' }, TODAY).accommodationTo).toMatch(/both/)
  })
  it.each(['12345', '5000000000', '90000 0000a'])('rejects phone %s', (n) =>
    expect(validate({ ...base, cellNumber: n }, TODAY).cellNumber).toBeDefined())
  it('needs name and a 12-digit Aadhaar for a person not on a list', () => {
    const v = { ...base, personId: '' }
    expect(validate(v, TODAY)).toMatchObject({ name: expect.any(String), aadhaar: expect.any(String) })
    expect(validate({ ...v, name: 'A', aadhaar: '9000 0000 0001' }, TODAY)).toEqual({})
  })
  it('requires a darshan type and a numeric companion count', () => {
    expect(validate({ ...base, darshanType: '' }, TODAY).darshanType).toBeDefined()
    expect(validate({ ...base, companions: '-1' }, TODAY).companions).toBeDefined()
  })
})

describe('toInput', () => {
  it('builds a listed-person request with only the filled optional fields', () => {
    expect(toInput({ ...base, referredBy: ' Ramarao sir ', companions: '2' })).toEqual({
      category: 'party', personId: 'p1', cellNumber: '9000000000', darshanDate: '2026-12-31',
      darshanType: 'vip_break', companions: 2, referredBy: 'Ramarao sir',
    })
  })
  it('sends a cleaned Aadhaar for a new person and no companion names anywhere', () => {
    const input = toInput({ ...base, personId: '', name: ' New One ', aadhaar: '9000-0000-0001' })
    expect(input.newPerson).toEqual({ name: 'New One', aadhaar: '900000000001' })
    expect(Object.keys(input)).not.toContain('companionNames')
  })
})
