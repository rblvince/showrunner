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

export type Decision = 'keep' | 'dismiss'

export interface Note {
  key: string
  source: 'rules' | 'judge'
  scene: number
  label: string
  quote: string
  message: string
  decision: Decision | null
}

export interface NotesView {
  run_id: string | null
  notes: Note[]
}

export interface Shot {
  id: string
  route?: string
  reasons?: string[]
  planned_s?: number
  built_s?: number | null
}

export interface Drift {
  shot: string
  kind: string
  message: string
}

export interface PlanView {
  run_id: string | null
  shots: Shot[]
  drift: Drift[]
  approved: boolean
}

export interface Take {
  line: string
  n: number
  speed: number
  seconds: number
  wav: string
  fits: boolean | null
  picked: boolean
}
