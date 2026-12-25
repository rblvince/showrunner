import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fakeBacklot } from './test/backlot'
import { POLL_MS, useActiveRun } from './useActiveRun'

describe('useActiveRun', () => {
  it('tells the page when a run finishes, so it can reload', async () => {
    vi.useFakeTimers()
    let active: unknown = { episode: 2, run_id: 'r1' }
    fakeBacklot({ '/runs/active': () => active })
    const onFinished = vi.fn()
    const { result } = renderHook(() => useActiveRun(onFinished))
    await act(() => vi.advanceTimersByTimeAsync(0))
    expect(result.current.active).toEqual({ episode: 2, run_id: 'r1' })
    active = null
    await act(() => vi.advanceTimersByTimeAsync(POLL_MS))
    expect(result.current.active).toBeNull()
    expect(onFinished).toHaveBeenCalledOnce()
  })

  it('keeps quiet when Backlot is down', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('down')))
    const { result } = renderHook(() => useActiveRun(() => undefined))
    await act(() => vi.advanceTimersByTimeAsync(POLL_MS))
    expect(result.current.active).toBeNull()
  })
})
