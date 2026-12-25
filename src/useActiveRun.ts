import { useEffect, useRef, useState } from 'react'
import { api } from './api'
import type { ActiveRun } from './types'

export const POLL_MS = 2000

/** Polls the run in progress; calls `onFinished` when one ends. */
export function useActiveRun(onFinished: () => void): { active: ActiveRun | null; refresh: () => void } {
  const [active, setActive] = useState<ActiveRun | null>(null)
  const [tick, setTick] = useState(0)
  const finished = useRef(onFinished)
  const previous = useRef<ActiveRun | null>(null)

  useEffect(() => {
    finished.current = onFinished
  })

  useEffect(() => {
    let current = true
    const poll = () =>
      api.active().then(
        (run) => {
          if (!current) return
          if (previous.current && !run) finished.current()
          previous.current = run
          setActive(run)
        },
        () => undefined, // the board already says when Backlot is down
      )
    void poll()
    const timer = setInterval(poll, POLL_MS)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [tick])

  return { active, refresh: () => setTick((t) => t + 1) }
}
