import type { ActiveRun, Episode, RunOptions, RunSummary } from './types'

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

export const api = {
  episodes: () => json<Episode[]>('/episodes'),
  episode: (n: number) => json<Episode>(`/episodes/${n}`),
  runs: (n: number) => json<RunSummary[]>(`/episodes/${n}/runs`),
  report: async (n: number, runId: string, name: string) =>
    (await request(`/episodes/${n}/runs/${runId}/reports/${encodeURIComponent(name)}`)).text(),
  active: () => json<ActiveRun | null>('/runs/active'),
  startRun: (n: number, options: RunOptions) =>
    json<ActiveRun>(`/episodes/${n}/runs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(options),
    }),
}
