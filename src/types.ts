export type State = 'done' | 'partial' | 'failed' | 'skipped' | 'todo'

export interface StageStatus {
  stage: string
  state: State
  detail: string
}

export interface Episode {
  number: number
  title: string
  stages: StageStatus[]
  latest_run: string | null
  next_step: string | null
}

export interface StageResult {
  stage: string
  code: number | null
  report: string
}

export interface RunSummary {
  run_id: string
  ok: boolean
  stages: StageResult[]
}

export interface ActiveRun {
  episode: number
  run_id: string
}

export interface RunOptions {
  gate: boolean
  judge: boolean
  voices: boolean
}
