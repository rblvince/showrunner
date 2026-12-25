import { useEffect, useRef, useState } from 'react'
import { api, EVENTS_URL } from './api'
import type { ActiveRun } from './types'

export const POLL_MS = 2000

/**
 * The run in progress. Polling finds a run; while one goes, server-sent events follow it stage by
 * stage. Calls `onFinished` when a run ends.
 */
export function useActiveRun(onFinished: () => void): { active: ActiveRun | null; refresh: () => void } {
  const [active, setActive] = useState<ActiveRun | null>(null)
  const [tick, setTick] = useState(0)
  const finished = useRef(onFinished)
  const previous = useRef<ActiveRun | null>(null)

  useEffect(() => {
    finished.current = onFinished
  })

  const update = (run: ActiveRun | null) => {
    if (previous.current && !run) finished.current()
    previous.current = run
    setActive(run)
  }
  const apply = useRef(update)
  useEffect(() => {
    apply.current = update
  })

  useEffect(() => {
    let current = true
    const poll = () =>
      api.active().then(
        (run) => current && apply.current(run),
        () => undefined, // the board already says when Backlot is down
      )
    void poll()
    const timer = setInterval(poll, POLL_MS)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [tick])

  const running = active !== null
  useEffect(() => {
    if (!running || typeof EventSource === 'undefined') return
    const stream = new EventSource(EVENTS_URL)
    stream.addEventListener('run', (event) => apply.current(JSON.parse((event as MessageEvent<string>).data) as ActiveRun))
    stream.addEventListener('end', () => {
      stream.close() // or the browser reconnects and asks again
      apply.current(null)
    })
    return () => stream.close()
  }, [running])

  return { active, refresh: () => setTick((t) => t + 1) }
}
