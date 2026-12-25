import type { RunSummary, State } from './types'

export const STAGES: Record<string, { label: string; gear?: string }> = {
  script: { label: 'Script' },
  continuity: { label: 'Continuity', gear: 'Chekhov' },
  critique: { label: 'Critique', gear: 'Red Pen' },
  direction: { label: 'Direction', gear: 'Regia' },
  'shot-plan': { label: 'Shot plan', gear: 'Shot Caller' },
  'voice-takes': { label: 'Voice takes', gear: 'Take Two' },
  render: { label: 'Render', gear: 'Puntata' },
  qc: { label: 'QC', gear: 'Backlot' },
}

export const STAGE_ORDER = Object.keys(STAGES)

export const STATE_LABEL: Record<State, string> = {
  done: 'Done',
  partial: 'Partly done',
  failed: 'Failed',
  skipped: 'Skipped',
  todo: 'Not run',
}

export function stageLabel(stage: string): string {
  return STAGES[stage]?.label ?? stage
}

/** Reports a run wrote: one per stage that ran, plus Shot Caller's plan when it succeeded. */
export function reportsOf(run: RunSummary): string[] {
  const ran = run.stages.filter((s) => s.code !== null).map((s) => s.report)
  const planned = run.stages.some((s) => s.stage === 'shot-plan' && s.code === 0)
  return planned ? [...ran, 'shotplan.json'] : ran
}
