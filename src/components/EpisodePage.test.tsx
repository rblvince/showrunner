import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { direction, fakeBacklot, noDirection, notes, plan, run, takes, tuesday } from '../test/backlot'
import { EpisodePage } from './EpisodePage'

const renderPage = (url = '/episodes/2') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/episodes/:n" element={<EpisodePage />} />
      </Routes>
    </MemoryRouter>,
  )

const routes = {
  '/episodes/2': tuesday,
  '/episodes/2/runs': [run],
  '/runs/active': null,
  '/episodes/2/notes': notes,
  '/episodes/2/plan': plan,
  '/episodes/2/takes': takes,
  '/episodes/2/direction': direction,
  [`/episodes/2/runs/${run.run_id}/reports/critique.json`]: '{"scenes":2,"findings":[]}',
}

describe('EpisodePage', () => {
  it('shows how much of the direction is locked, the last QC and a way into Regia', async () => {
    fakeBacklot(routes)
    renderPage()
    const panel = await screen.findByRole('region', { name: 'Direction' })
    expect(await within(panel).findByText('3 of 18 shots locked')).toBeInTheDocument()
    expect(within(panel).getByText('The plan stays open until every shot is locked.')).toBeInTheDocument()
    expect(within(panel).getByText('Last QC failed on EP-002_v004.mp4: held frames')).toBeInTheDocument()
    const link = within(panel).getByRole('link', { name: 'Open in Regia' })
    expect(link).toHaveAttribute('href', 'http://localhost:5180')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('invites to direct in Regia when there is no direction yet', async () => {
    fakeBacklot({ ...routes, '/episodes/2/direction': noDirection })
    renderPage()
    const panel = await screen.findByRole('region', { name: 'Direction' })
    expect(await within(panel).findByText(/No direction yet/)).toBeInTheDocument()
    expect(within(panel).getByText('No QC yet.')).toBeInTheDocument()
  })

  it('can run the QC with the chain', async () => {
    const fetchMock = fakeBacklot({ ...routes, 'POST /episodes/2/runs': { episode: 2, run_id: 'r2' } })
    renderPage()
    await userEvent.click(await screen.findByLabelText(/Check the newest export/))
    const form = screen.getByRole('group', { name: 'Run the chain' }).closest('form')!
    await userEvent.click(form.querySelector('button[type=submit]')!)
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(String(post?.[1]?.body))).toMatchObject({ qc: true })
  })

  it('lists past runs with what each stage did', async () => {
    fakeBacklot(routes)
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Episode 2: Tuesday' })).toBeInTheDocument()
    expect(await screen.findByText('25 Dec 2026, 00:38')).toBeInTheDocument()
    expect(screen.getByText('Continuity: failed (exit 1)')).toBeInTheDocument()
    expect(screen.getByText('Stopped short')).toBeInTheDocument()
  })

  it('opens a report, indented when it is JSON', async () => {
    fakeBacklot(routes)
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'critique.json' }))
    const report = await screen.findByRole('region', { name: 'Report critique.json' })
    expect(report.querySelector('pre')?.textContent).toBe('{\n  "scenes": 2,\n  "findings": []\n}')
    expect(screen.getByRole('button', { name: 'critique.json' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens the report named in the address', async () => {
    fakeBacklot(routes)
    renderPage(`/episodes/2?run=${run.run_id}&report=critique.json`)
    expect(await screen.findByRole('region', { name: 'Report critique.json' })).toBeInTheDocument()
  })

  it('runs with the options chosen', async () => {
    const fetchMock = fakeBacklot({ ...routes, 'POST /episodes/2/runs': { episode: 2, run_id: 'r2' } })
    renderPage()
    await userEvent.click(await screen.findByLabelText(/Stop at continuity errors/))
    await userEvent.click(screen.getByLabelText(/Ask Red Pen's judge/))
    const form = screen.getByRole('group', { name: 'Run the chain' }).closest('form')!
    await userEvent.click(form.querySelector('button[type=submit]')!)
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({ gate: false, judge: true, voices: false, qc: false })
  })

  it('approving the shot plan moves the strip on', async () => {
    let approved = false
    const done = { ...tuesday, stages: tuesday.stages.map((s) => (s.stage === 'shot-plan' ? { ...s, detail: 'approved' } : s)) }
    fakeBacklot({
      ...routes,
      '/episodes/2': () => (approved ? done : tuesday),
      'PUT /episodes/2/plan/approval': () => {
        approved = true
        return { ...plan, approved: true }
      },
    })
    renderPage()
    const calls = await screen.findByRole('region', { name: 'Your calls' })
    await userEvent.click(await within(calls).findByRole('button', { name: 'Approve this plan' }))
    expect(await screen.findByText('approved')).toBeInTheDocument()
  })

  it('says so when the episode does not exist', async () => {
    fakeBacklot({ '/runs/active': null })
    renderPage('/episodes/9')
    expect((await screen.findAllByRole('alert'))[0]).toHaveTextContent('no route GET /episodes/9')
  })

  it('invites a first run when there is none', async () => {
    fakeBacklot({ ...routes, '/episodes/2/runs': [] })
    renderPage()
    expect(await screen.findByText(/No runs yet/)).toBeInTheDocument()
  })
})
