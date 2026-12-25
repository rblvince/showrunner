import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { fakeBacklot } from './test/backlot'
import { fakeEventSource } from './test/eventSource'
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

describe('useActiveRun, live', () => {
  it('follows the run stage by stage over server-sent events, then closes the stream', async () => {
    vi.useFakeTimers()
    const streams = fakeEventSource()
    let active: unknown = { episode: 2, run_id: 'r1', stages: ['continuity', 'critique'], current: null, finished: [] }
    fakeBacklot({ '/runs/active': () => active })
    const onFinished = vi.fn()
    const { result } = renderHook(() => useActiveRun(onFinished))
    await act(() => vi.advanceTimersByTimeAsync(0))
    const [stream] = streams.open
    expect(stream.url).toBe('/api/runs/active/events')
    act(() => stream.emit('run', { ...(active as object), current: 'critique', finished: [{ stage: 'continuity', code: 0 }] }))
    expect(result.current.active?.current).toBe('critique')
    active = null
    await act(async () => stream.emit('end', null))
    expect(stream.closed).toBe(true)
    expect(result.current.active).toBeNull()
    expect(onFinished).toHaveBeenCalledOnce()
  })

  it('keeps one stream open while the run changes', async () => {
    vi.useFakeTimers()
    const streams = fakeEventSource()
    fakeBacklot({ '/runs/active': { episode: 2, run_id: 'r1', stages: [], current: null, finished: [] } })
    renderHook(() => useActiveRun(() => undefined))
    await act(() => vi.advanceTimersByTimeAsync(POLL_MS * 2))
    expect(streams.open).toHaveLength(1)
  })
})
