import { todayIso } from './format'

describe('todayIso', () => {
  afterEach(() => vi.useRealTimers())
  it('is the Indian date even when UTC is still the previous day', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-29T20:00:00Z')) // 01:30 on 30 Dec in India
    expect(todayIso()).toBe('2026-12-30')
  })
})
