import { describe, expect, it, vi } from 'vitest'
import { ApiError, OFFLINE, api } from './api'
import { fakeBacklot } from './test/backlot'

describe('api', () => {
  it('says how to start Backlot when nothing answers', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(api.episodes()).rejects.toEqual(new ApiError(0, OFFLINE))
  })

  it('treats a proxy error page as Backlot being down', async () => {
    fakeBacklot({ '/episodes': new Response('Bad gateway', { status: 502 }) })
    await expect(api.episodes()).rejects.toThrow(OFFLINE)
  })

  it("passes on Backlot's own error detail", async () => {
    fakeBacklot({ 'POST /episodes/2/runs': new Response(JSON.stringify({ detail: 'a run is in progress' }), { status: 409 }) })
    await expect(api.startRun(2, { gate: true, judge: false, voices: false, qc: false })).rejects.toMatchObject({
      status: 409,
      message: 'a run is in progress',
    })
  })

  it('names the status when a client error has no detail', async () => {
    fakeBacklot({ '/episodes/9': new Response('nope', { status: 404 }) })
    await expect(api.episode(9)).rejects.toThrow('Backlot answered 404')
  })

  it('posts the run options as JSON', async () => {
    const fetchMock = fakeBacklot({ 'POST /episodes/2/runs': { episode: 2, run_id: 'x' } })
    await api.startRun(2, { gate: false, judge: true, voices: false, qc: false })
    const [, init] = fetchMock.mock.calls[0]
    expect(JSON.parse(String(init?.body))).toEqual({ gate: false, judge: true, voices: false, qc: false })
  })

  it('escapes report names and returns the text as written', async () => {
    const fetchMock = fakeBacklot({ '/episodes/2/runs/r1/reports/a%2Fb.txt': 'plain text' })
    expect(await api.report(2, 'r1', 'a/b.txt')).toBe('plain text')
    expect(String(fetchMock.mock.calls[0][0])).toBe('/api/episodes/2/runs/r1/reports/a%2Fb.txt')
  })
})
