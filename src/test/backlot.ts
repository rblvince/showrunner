import { vi } from 'vitest'
import type { Episode, RunSummary } from '../types'

export const tuesday: Episode = {
  number: 2,
  title: 'Tuesday',
  latest_run: '20261225-003838-157091',
  next_step: 'continuity',
  stages: [
    { stage: 'script', state: 'done', detail: 'copione.md' },
    { stage: 'continuity', state: 'failed', detail: '' },
    { stage: 'critique', state: 'done', detail: '' },
    { stage: 'shot-plan', state: 'done', detail: '' },
    { stage: 'voice-takes', state: 'todo', detail: '' },
    { stage: 'render', state: 'partial', detail: '11/18 shots rendered' },
  ],
}

export const monday: Episode = {
  ...tuesday,
  number: 1,
  title: 'Monday',
  latest_run: null,
  next_step: null,
  stages: tuesday.stages.map((s) => ({ ...s, state: 'done' as const })),
}

export const run: RunSummary = {
  run_id: '20261225-003838-157091',
  ok: false,
  stages: [
    { stage: 'continuity', code: 1, report: 'continuity.json' },
    { stage: 'critique', code: 0, report: 'critique.json' },
    { stage: 'shot-plan', code: 0, report: 'shot-plan.txt' },
  ],
}

type Reply = unknown | ((init?: RequestInit) => unknown)

/** A fake Backlot behind fetch: `routes` maps "METHOD /path" (or "/path" for GET) to a reply. */
export function fakeBacklot(routes: Record<string, Reply>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).replace(/^\/api/, '')
    const method = init?.method ?? 'GET'
    const key = method === 'GET' && path in routes ? path : `${method} ${path}`
    if (!(key in routes)) return new Response(JSON.stringify({ detail: `no route ${key}` }), { status: 404 })
    const route = routes[key]
    const reply = typeof route === 'function' ? (route as (i?: RequestInit) => unknown)(init) : route
    if (reply instanceof Response) return reply
    return new Response(typeof reply === 'string' ? reply : JSON.stringify(reply), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
