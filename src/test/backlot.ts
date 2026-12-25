import { vi } from 'vitest'
import type { DirectionView, Episode, NotesView, PlanView, RunSummary, Take } from '../types'

export const tuesday: Episode = {
  number: 2,
  title: 'Tuesday',
  latest_run: '20261225-003838-157091',
  next_step: 'continuity',
  stages: [
    { stage: 'script', state: 'done', detail: 'copione.md' },
    { stage: 'continuity', state: 'failed', detail: '' },
    { stage: 'critique', state: 'done', detail: '' },
    { stage: 'direction', state: 'partial', detail: '3/18 shots locked' },
    { stage: 'shot-plan', state: 'partial', detail: 'approved, 3/18 shots locked' },
    { stage: 'voice-takes', state: 'todo', detail: '' },
    { stage: 'render', state: 'partial', detail: '11/18 shots rendered' },
    { stage: 'qc', state: 'failed', detail: 'held frames' },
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

export const notes: NotesView = {
  run_id: '20261225-003838-157091',
  notes: [
    { key: 'a1', source: 'rules', scene: 1, label: 'cliche', quote: 'heart of gold', message: 'a stock phrase', decision: null },
    { key: 'b2', source: 'judge', scene: 2, label: 'subtext: slop', quote: 'I am sad', message: 'says the feeling', decision: 'dismiss' },
  ],
}

export const plan: PlanView = {
  run_id: '20261225-003838-157091',
  shots: [
    { id: 'S01', route: 'codice', reasons: ['graphic card or phone screen'], planned_s: 2, built_s: 2 },
    { id: 'S02', route: 'previz', reasons: [], planned_s: 3, built_s: null },
  ],
  drift: [{ shot: 'S02', kind: 'not-rendered', message: 'no render yet' }],
  approved: false,
}

export const takes: Take[] = [1, 2].map((n) => ({
  line: 'S01-B01', n, speed: n === 1 ? 0.9 : 1, seconds: 1.4, wav: `S01-B01_t${n}.wav`, fits: n === 1, picked: false,
}))

export const direction: DirectionView = {
  found: true,
  locked: 3,
  total: 18,
  qc: { run_id: '20261225-003838-157091', ok: false, video: 'EP-002_v004.mp4', detail: '', failed: ['held frames'] },
}

export const noDirection: DirectionView = { found: false, locked: 0, total: 0, qc: null }
