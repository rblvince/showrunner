import { STAGES, stageLabel } from '../stages'
import type { ActiveRun } from '../types'

type Step = 'done' | 'failed' | 'skipped' | 'running' | 'waiting'

const LOOK: Record<Step, string> = {
  done: 'bg-paper-done text-ink',
  failed: 'bg-paper-failed text-ink',
  skipped: 'bg-paper-skipped hatch text-ink',
  running: 'bg-paper-partial text-ink',
  waiting: 'bg-board-deep text-chalk-dim',
}

function stepOf(run: ActiveRun, stage: string): Step {
  const result = run.finished.find((f) => f.stage === stage)
  if (result) return result.code === null ? 'skipped' : result.code === 0 ? 'done' : 'failed'
  return stage === run.current ? 'running' : 'waiting'
}

function headline(run: ActiveRun, stages: string[]): string {
  if (!run.current) return `Running the chain on episode ${run.episode}.`
  const gear = STAGES[run.current]?.gear
  const position = stages.indexOf(run.current) + 1
  return `Episode ${run.episode}: ${stageLabel(run.current)}${gear ? ` with ${gear}` : ''}, stage ${position} of ${stages.length}.`
}

/** The run in progress, stage by stage, as Backlot streams it. */
export function RunProgress({ run }: { run: ActiveRun }) {
  const stages = run.stages ?? [] // older Backlots send only the episode and run id
  const live = { ...run, finished: run.finished ?? [], current: run.current ?? null }
  return (
    <div className="rounded-sm border-l-4 border-paper-partial bg-board px-3 py-2">
      <p role="status">{headline(live, stages)}</p>
      {stages.length > 0 && (
        <ol className="mt-2 flex flex-wrap gap-1">
          {stages.map((stage) => {
            const step = stepOf(live, stage)
            return (
              <li
                key={stage}
                aria-label={`${stageLabel(stage)}: ${step}`}
                className={`condensed rounded-sm px-2 py-0.5 text-sm font-semibold ${LOOK[step]} ${step === 'running' ? 'motion-safe:animate-pulse' : ''}`}
              >
                {stageLabel(stage)}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
