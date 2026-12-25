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

export interface StageOutcome {
  stage: string
  code: number | null // null: skipped after a gate failed
}

export interface ActiveRun {
  episode: number
  run_id: string
  stages: string[] // the chain, in order
  current: string | null // the stage running now
  finished: StageOutcome[]
}

export interface ArchiveHit {
  document_id: number
  kind: string
  title: string
  section: string
  text: string
  similarity: number
}

export interface RunOptions {
  gate: boolean
  judge: boolean
  voices: boolean
  qc: boolean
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

export interface QcSummary {
  run_id: string
  ok: boolean | null
  video: string | null
  detail: string
  failed: string[]
}

/** Regia's direction for an episode: how many shots are locked, and what the latest QC said. */
export interface DirectionView {
  found: boolean
  locked: number
  total: number
  qc: QcSummary | null
}
