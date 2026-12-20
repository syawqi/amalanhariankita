import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { baca, tulis, useTersimpan } from './store'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('baca dan tulis', () => {
  it('returns the default when nothing is stored', () => {
    expect(baca('x', 3)).toBe(3)
  })

  it('round-trips a value under the aam: prefix', () => {
    tulis('x', { a: 1 })
    expect(localStorage.getItem('aam:x')).toBe('{"a":1}')
    expect(baca('x', null)).toEqual({ a: 1 })
  })

  it('returns the default when the stored value is corrupt', () => {
    localStorage.setItem('aam:x', '{oops')
    expect(baca('x', 7)).toBe(7)
  })

  it('returns the default when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(baca('x', 'a')).toBe('a')
  })

  it('does not throw when writing fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    expect(() => tulis('x', 1)).not.toThrow()
  })
})

describe('useTersimpan', () => {
  it('starts from the default, then updates state and persists', () => {
    const { result } = renderHook(() => useTersimpan('n', 0))
    expect(result.current[0]).toBe(0)
    act(() => result.current[1](5))
    expect(result.current[0]).toBe(5)
    expect(localStorage.getItem('aam:n')).toBe('5')
  })

  it('lets a later instance read the persisted value', () => {
    const first = renderHook(() => useTersimpan('n', 0))
    act(() => first.result.current[1](9))
    const second = renderHook(() => useTersimpan('n', 0))
    expect(second.result.current[0]).toBe(9)
  })
})
