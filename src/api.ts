import type {
  ActiveRun,
  ArchiveHit,
  Decision,
  DirectionView,
  Episode,
  NotesView,
  PlanView,
  RunOptions,
  RunSummary,
  Take,
} from './types'

const BASE = '/api'
export const OFFLINE = 'Backlot is not answering. Start it with `uv run backlot serve` in progetti/backlot.'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function detailOf(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json()
    if (body && typeof body === 'object' && 'detail' in body && typeof body.detail === 'string') {
      return body.detail
    }
  } catch {
    // not JSON: fall through to the status line
  }
  return response.status >= 500 ? OFFLINE : `Backlot answered ${response.status}`
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(BASE + path, init)
  } catch {
    throw new ApiError(0, OFFLINE)
  }
  if (!response.ok) throw new ApiError(response.status, await detailOf(response))
  return response
}

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  return (await request(path, init)).json() as Promise<T>
}

const send = <T>(method: string, path: string, body: unknown) =>
  json<T>(path, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

export const EVENTS_URL = `${BASE}/runs/active/events`

export const takeUrl = (n: number, wav: string) => `${BASE}/episodes/${n}/takes/${encodeURIComponent(wav)}`

export const api = {
  episodes: () => json<Episode[]>('/episodes'),
  episode: (n: number) => json<Episode>(`/episodes/${n}`),
  runs: (n: number) => json<RunSummary[]>(`/episodes/${n}/runs`),
  report: async (n: number, runId: string, name: string) =>
    (await request(`/episodes/${n}/runs/${runId}/reports/${encodeURIComponent(name)}`)).text(),
  active: () => json<ActiveRun | null>('/runs/active'),
  startRun: (n: number, options: RunOptions) => send<ActiveRun>('POST', `/episodes/${n}/runs`, options),
  notes: (n: number) => json<NotesView>(`/episodes/${n}/notes`),
  triage: (n: number, key: string, decision: Decision | null) =>
    send<NotesView>('PUT', `/episodes/${n}/notes/${encodeURIComponent(key)}`, { decision }),
  plan: (n: number) => json<PlanView>(`/episodes/${n}/plan`),
  direction: (n: number) => json<DirectionView>(`/episodes/${n}/direction`),
  approvePlan: (n: number, approved: boolean) => send<PlanView>('PUT', `/episodes/${n}/plan/approval`, { approved }),
  takes: (n: number) => json<Take[]>(`/episodes/${n}/takes`),
  pickTake: (n: number, line: string, take: number) =>
    send<Take[]>('POST', `/episodes/${n}/takes/${encodeURIComponent(line)}/pick`, { take }),
}

const MOVIOLA = '/moviola'
export const ARCHIVE_SIZE = 8
export const MOVIOLA_OFFLINE =
  'Moviola is not answering. Start its database and API with `docker compose --profile app up` in progetti/moviola.'

/** Moviola's semantic search over the scene archive (Cineteca's films). Read-only, no LLM call. */
export async function searchArchive(query: string): Promise<ArchiveHit[]> {
  const params = new URLSearchParams({ q: query, k: String(ARCHIVE_SIZE) })
  let response: Response
  try {
    response = await fetch(`${MOVIOLA}/search?${params.toString()}`)
  } catch {
    throw new ApiError(0, MOVIOLA_OFFLINE)
  }
  if (!response.ok) throw new ApiError(response.status, response.status >= 500 ? MOVIOLA_OFFLINE : `Moviola answered ${response.status}`)
  const body = (await response.json()) as { hits?: ArchiveHit[] }
  return body.hits ?? []
}
