import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { fakeBacklot, notes, plan, takes } from '../test/backlot'
import { NotesPanel } from './NotesPanel'
import { PlanPanel } from './PlanPanel'
import { TakesPanel } from './TakesPanel'

const bodyOf = (fetchMock: ReturnType<typeof fakeBacklot>, method: string) =>
  JSON.parse(String(fetchMock.mock.calls.find(([, init]) => init?.method === method)?.[1]?.body))

describe('NotesPanel', () => {
  it('shows each note with where it came from and how many are left to decide', async () => {
    fakeBacklot({ '/episodes/2/notes': notes })
    render(<NotesPanel episode={2} />)
    expect(await screen.findByText('“heart of gold”')).toBeInTheDocument()
    expect(screen.getByText('1 of 2 left to decide')).toBeInTheDocument()
    const judged = screen.getByRole('listitem', { name: /subtext: slop/ })
    expect(within(judged).getByText(/Judge, scene 2/)).toBeInTheDocument()
    expect(within(judged).getByRole('button', { name: 'Dismiss' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps a note, and a second press takes the decision back', async () => {
    const kept = { ...notes, notes: [{ ...notes.notes[0], decision: 'keep' as const }, notes.notes[1]] }
    const fetchMock = fakeBacklot({ '/episodes/2/notes': notes, 'PUT /episodes/2/notes/a1': kept })
    render(<NotesPanel episode={2} />)
    const note = await screen.findByRole('listitem', { name: /cliche/ })
    await userEvent.click(within(note).getByRole('button', { name: 'Keep' }))
    expect(bodyOf(fetchMock, 'PUT')).toEqual({ decision: 'keep' })
    expect(await screen.findByText('All 2 decided')).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('listitem', { name: /cliche/ })).getByRole('button', { name: 'Keep' }))
    expect(JSON.parse(String(fetchMock.mock.calls.at(-1)?.[1]?.body))).toEqual({ decision: null })
  })

  it('says when Red Pen has not read the script yet', async () => {
    fakeBacklot({ '/episodes/2/notes': { run_id: null, notes: [] } })
    render(<NotesPanel episode={2} />)
    expect(await screen.findByText(/No critique yet/)).toBeInTheDocument()
  })

  it('says when the script came back clean', async () => {
    fakeBacklot({ '/episodes/2/notes': { run_id: 'r', notes: [] } })
    render(<NotesPanel episode={2} />)
    expect(await screen.findByText(/Red Pen found nothing/)).toBeInTheDocument()
  })
})

describe('PlanPanel', () => {
  it('lists the shots and what drifted, then approves the plan', async () => {
    const onChange = vi.fn()
    const fetchMock = fakeBacklot({
      '/episodes/2/plan': plan,
      'PUT /episodes/2/plan/approval': { ...plan, approved: true },
    })
    render(<PlanPanel episode={2} onChange={onChange} />)
    const row = await screen.findByRole('row', { name: /S01/ })
    expect(within(row).getByText('codice')).toBeInTheDocument()
    expect(screen.getByText('S02: no render yet')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Approve this plan' }))
    expect(bodyOf(fetchMock, 'PUT')).toEqual({ approved: true })
    expect(await screen.findByText('Approved')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Withdraw approval' })).toBeInTheDocument()
    expect(onChange).toHaveBeenCalled()
  })

  it('says when there is no plan to approve', async () => {
    fakeBacklot({ '/episodes/2/plan': { run_id: null, shots: [], drift: [], approved: false } })
    render(<PlanPanel episode={2} onChange={() => {}} />)
    expect(await screen.findByText(/No shot plan yet/)).toBeInTheDocument()
  })
})

describe('TakesPanel', () => {
  it('lets you hear every take and puts the chosen one in the cut', async () => {
    const onChange = vi.fn()
    const picked = takes.map((t) => ({ ...t, picked: t.n === 2 }))
    const fetchMock = fakeBacklot({ '/episodes/2/takes': takes, 'POST /episodes/2/takes/S01-B01/pick': picked })
    render(<TakesPanel episode={2} busy={false} onChange={onChange} />)
    const line = await screen.findByRole('group', { name: 'Line S01-B01' })
    expect(line.querySelectorAll('audio')).toHaveLength(2)
    expect(line.querySelector('audio')?.getAttribute('src')).toBe('/api/episodes/2/takes/S01-B01_t1.wav')
    expect(within(line).getByText(/too long for its shot/)).toBeInTheDocument()
    await userEvent.click(within(line).getByRole('button', { name: 'Use take 2' }))
    expect(bodyOf(fetchMock, 'POST')).toEqual({ take: 2 })
    expect(await within(line).findByText('In the cut')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalled()
  })

  it('shows why a pick failed', async () => {
    fakeBacklot({
      '/episodes/2/takes': takes,
      'POST /episodes/2/takes/S01-B01/pick': new Response(JSON.stringify({ detail: 'lipsync broke' }), { status: 502 }),
    })
    render(<TakesPanel episode={2} busy={false} onChange={() => {}} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Use take 1' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('lipsync broke')
  })

  it('points to the voice takes option when nothing is recorded', async () => {
    fakeBacklot({ '/episodes/2/takes': [] })
    render(<TakesPanel episode={2} busy={false} onChange={() => {}} />)
    expect(await screen.findByText(/Record voice takes/)).toBeInTheDocument()
  })
})
