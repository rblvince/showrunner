import { describe, expect, it } from 'vitest'
import { pretty, runTime } from './format'
import { reportsOf, stageLabel } from './stages'
import { run } from './test/backlot'

describe('format', () => {
  it('reads a run id as a local time', () => {
    expect(runTime('20261225-003838-157091')).toBe('25 Dec 2026, 00:38')
    expect(runTime('not-a-run')).toBe('not-a-run')
  })

  it('indents JSON reports and leaves anything else alone', () => {
    expect(pretty('a.json', '{"scenes":2}')).toBe('{\n  "scenes": 2\n}')
    expect(pretty('a.json', 'Traceback: boom')).toBe('Traceback: boom')
    expect(pretty('a.txt', '{"x":1}')).toBe('{"x":1}')
  })

  it("lists the reports of stages that ran, plus the shot plan when it was written", () => {
    expect(reportsOf(run)).toEqual(['continuity.json', 'critique.json', 'shot-plan.txt', 'shotplan.json'])
    const gated = { ...run, stages: [run.stages[0], { ...run.stages[1], code: null }, { ...run.stages[2], code: null }] }
    expect(reportsOf(gated)).toEqual(['continuity.json'])
  })

  it('names unknown stages by their id', () => {
    expect(stageLabel('critique')).toBe('Critique')
    expect(stageLabel('grading')).toBe('grading')
  })
})
