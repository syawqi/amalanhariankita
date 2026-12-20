import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tanggalLokal, useHariIni } from './tanggal'

describe('tanggalLokal', () => {
  it('formats the local date, not UTC', () => {
    expect(tanggalLokal(new Date(2026, 11, 20, 0, 30))).toBe('2026-12-20')
  })

  it('zero-pads month and day', () => {
    expect(tanggalLokal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('useHariIni', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 20, 23, 59, 30))
  })
  afterEach(() => vi.useRealTimers())

  it('returns today at mount', () => {
    const { result } = renderHook(() => useHariIni())
    expect(result.current).toBe('2026-12-20')
  })

  it('switches to the new day when the tab becomes visible after midnight', () => {
    const { result } = renderHook(() => useHariIni())
    vi.setSystemTime(new Date(2026, 11, 21, 0, 0, 10))
    expect(result.current).toBe('2026-12-20')
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(result.current).toBe('2026-12-21')
  })

  it('switches through the once-a-minute tick without any event', () => {
    const { result } = renderHook(() => useHariIni())
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(result.current).toBe('2026-12-21')
  })
})
