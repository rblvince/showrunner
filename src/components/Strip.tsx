import { Link } from 'react-router-dom'
import { STATE_LABEL, stageLabel } from '../stages'
import type { Episode, State, StageStatus } from '../types'
import { GreaseRing } from './GreaseRing'

const PAPER: Record<State, string> = {
  done: 'bg-paper-done',
  partial: 'bg-paper-partial',
  failed: 'bg-paper-failed',
  skipped: 'bg-paper-skipped hatch',
  todo: 'bg-paper-todo',
}

export const ROW = 'h-16'

function Cell({ status, next }: { status: StageStatus; next: boolean }) {
  return (
    <li
      className={`relative ${ROW} border-b border-ink/15 px-2.5 py-2 text-ink ${PAPER[status.state]}`}
      aria-label={`${stageLabel(status.stage)}: ${STATE_LABEL[status.state]}${status.detail ? `, ${status.detail}` : ''}${next ? ', next step' : ''}`}
    >
      {next && <GreaseRing />}
      <span className="condensed block text-[0.95rem] font-semibold leading-tight">{STATE_LABEL[status.state]}</span>
      {status.detail && <span className="condensed block truncate text-xs text-ink-soft">{status.detail}</span>}
    </li>
  )
}

interface StripProps {
  episode: Episode
  /** A run of this episode is in progress. */
  running: boolean
  /** Some run is in progress, so none can start. */
  busy: boolean
  /** Leave out where the page has its own run form. */
  onRun?: () => void
  linked?: boolean
}

export function Strip({ episode, running, busy, onRun, linked = true }: StripProps) {
  const heading = (
    <>
      <span className="condensed block text-4xl font-bold leading-none">{episode.number}</span>
      <span className="condensed mt-1 block truncate text-sm text-chalk-dim">{episode.title}</span>
    </>
  )
  return (
    <section aria-label={`Episode ${episode.number}: ${episode.title}`} className="w-36 shrink-0">
      <header className={`${ROW} bg-rail px-2.5 py-2`}>
        {linked ? (
          <Link to={`/episodes/${episode.number}`} className="block hover:text-white">
            {heading}
          </Link>
        ) : (
          heading
        )}
      </header>
      <ol>
        {episode.stages.map((s) => (
          <Cell key={s.stage} status={s} next={s.stage === episode.next_step} />
        ))}
      </ol>
      {onRun && (
      <div className={`${ROW} flex items-center bg-rail px-2.5`}>
        <button
          type="button"
          onClick={onRun}
          disabled={busy}
          className="condensed w-full rounded-sm border border-chalk/40 px-2 py-1.5 text-sm font-semibold enabled:hover:border-chalk enabled:hover:bg-board disabled:cursor-not-allowed disabled:opacity-50"
        >
          {running ? 'Running…' : 'Run the chain'}
        </button>
      </div>
      )}
    </section>
  )
}
