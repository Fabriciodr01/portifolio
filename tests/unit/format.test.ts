import { describe, expect, it } from 'vitest'
import { monthSpan } from '../../app/composables/useLocalized'

describe('monthSpan', () => {
  it('counts months inclusively', () => {
    expect(monthSpan('2024-11', '2026-07')).toBe(21)
    expect(monthSpan('2024-09', '2024-11')).toBe(3)
    expect(monthSpan('2023-02', '2024-08')).toBe(19)
  })
})
