import { describe, it, expect } from 'vitest'
import { formatDuration, formatHoursDecimal, formatNumber, formatDateLabel } from '@/utils/formatters'

describe('formatters', () => {
  it('formats duration in hours and minutes', () => {
    expect(formatDuration(0)).toBe('0m')
    expect(formatDuration(45 * 60000)).toBe('45m')
    expect(formatDuration(2 * 3600000)).toBe('2h')
    expect(formatDuration(2 * 3600000 + 15 * 60000)).toBe('2h 15m')
  })

  it('formats decimal hours', () => {
    expect(formatHoursDecimal(5400000)).toBe(1.5)
  })

  it('formats numbers according to locale', () => {
    expect(formatNumber(1234, 'pt')).toBe('1.234')
    expect(formatNumber(1234, 'en')).toBe('1,234')
  })

  it('formats date labels cleanly', () => {
    const label = formatDateLabel('2024-08-15', 'en')
    expect(label).toContain('2024')
    expect(label).toContain('15')
  })
})
