import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { fakeBacklot, monday, tuesday } from '../test/backlot'
import { Board } from './Board'

const renderBoard = () =>
  render(
    <MemoryRouter>
      <Board />
    </MemoryRouter>,
  )

describe('Board', () => {
  it('shows each episode as a strip with its stages and next step', async () => {
    fakeBacklot({ '/episodes': [monday, tuesday], '/runs/active': null })
    renderBoard()
    const strip = await screen.findByRole('region', { name: 'Episode 2: Tuesday' })
    expect(within(strip).getByLabelText('Continuity: Failed, next step')).toBeInTheDocument()
    expect(within(strip).getByLabelText('Render: Partly done, 11/18 shots rendered')).toBeInTheDocument()
    expect(within(strip).getByRole('link', { name: /Tuesday/ })).toHaveAttribute('href', '/episodes/2')
    const done = screen.getByRole('region', { name: 'Episode 1: Monday' })
    expect(within(done).queryByLabelText(/next step/)).not.toBeInTheDocument()
  })

  it('starts a run with the safe defaults and locks the board while it goes', async () => {
    let active: unknown = null
    const fetchMock = fakeBacklot({
      '/episodes': [tuesday],
      '/runs/active': () => active,
      'POST /episodes/2/runs': () => {
        active = { episode: 2, run_id: 'r1' }
        return active
      },
    })
    renderBoard()
    await userEvent.click(await screen.findByRole('button', { name: 'Run the chain' }))
    expect(await screen.findByRole('button', { name: 'Running…' })).toBeDisabled()
    expect(screen.getByText('Running the chain on episode 2.')).toBeInTheDocument()
    const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({ gate: true, judge: false, voices: false, qc: false })
  })

  it('reports a refused run', async () => {
    fakeBacklot({
      '/episodes': [tuesday],
      '/runs/active': null,
      'POST /episodes/2/runs': new Response(JSON.stringify({ detail: 'a run is in progress' }), { status: 409 }),
    })
    renderBoard()
    await userEvent.click(await screen.findByRole('button', { name: 'Run the chain' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('a run is in progress')
  })

  it('says how to start Backlot when it is down', async () => {
    fakeBacklot({ '/episodes': new Response('', { status: 502 }), '/runs/active': null })
    renderBoard()
    expect(await screen.findByRole('alert')).toHaveTextContent('uv run backlot serve')
  })

  it('invites adding an episode when there are none', async () => {
    fakeBacklot({ '/episodes': [], '/runs/active': null })
    renderBoard()
    await waitFor(() => expect(screen.getByText(/No episodes yet/)).toBeInTheDocument())
  })
})
