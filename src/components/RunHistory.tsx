import { runTime } from '../format'
import { reportsOf, stageLabel } from '../stages'
import type { RunSummary } from '../types'

function outcome(code: number | null): string {
  if (code === null) return 'skipped'
  return code === 0 ? 'passed' : `failed (exit ${code})`
}

interface RunHistoryProps {
  runs: RunSummary[]
  selected: { runId?: string; report?: string }
  onSelect: (runId: string, report: string) => void
}

export function RunHistory({ runs, selected, onSelect }: RunHistoryProps) {
  if (runs.length === 0) return <p className="text-chalk-dim">No runs yet. Run the chain to fill this in.</p>
  return (
    <ol className="space-y-3">
      {runs.map((run) => {
        const reports = reportsOf(run)
        return (
          <li key={run.run_id} className="rounded-sm bg-board p-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{runTime(run.run_id)}</span>
              <span className={run.ok ? 'text-paper-done' : 'text-paper-failed'}>{run.ok ? 'All passed' : 'Stopped short'}</span>
            </div>
            <ul className="mt-1 text-sm text-chalk-dim">
              {run.stages.map((s) => (
                <li key={s.stage}>
                  {stageLabel(s.stage)}: {outcome(s.code)}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {reports.map((name) => {
                const current = selected.runId === run.run_id && selected.report === name
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={current}
                    onClick={() => onSelect(run.run_id, name)}
                    className={`condensed rounded-sm px-2 py-0.5 text-sm ${current ? 'bg-chalk text-ink' : 'bg-rail hover:bg-chalk/20'}`}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
