import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RunProgress } from './RunProgress'

const base = { episode: 2, run_id: 'r1', stages: ['continuity', 'critique', 'shot-plan'] }

describe('RunProgress', () => {
  it('names the stage running now and its gear', () => {
    render(<RunProgress run={{ ...base, current: 'critique', finished: [{ stage: 'continuity', code: 0 }] }} />)
    expect(screen.getByRole('status')).toHaveTextContent('Episode 2: Critique with Red Pen, stage 2 of 3.')
    expect(screen.getByRole('listitem', { name: 'Continuity: done' })).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: 'Critique: running' })).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: 'Shot plan: waiting' })).toBeInTheDocument()
  })

  it('marks a failed stage and the ones a gate skipped', () => {
    render(<RunProgress run={{ ...base, current: null, finished: [{ stage: 'continuity', code: 1 }, { stage: 'critique', code: null }] }} />)
    expect(screen.getByRole('listitem', { name: 'Continuity: failed' })).toBeInTheDocument()
    expect(screen.getByRole('listitem', { name: 'Critique: skipped' })).toBeInTheDocument()
  })

  it('falls back to a plain line before the first stage starts', () => {
    render(<RunProgress run={{ episode: 2, run_id: 'r1', stages: [], current: null, finished: [] }} />)
    expect(screen.getByRole('status')).toHaveTextContent('Running the chain on episode 2.')
  })
})
