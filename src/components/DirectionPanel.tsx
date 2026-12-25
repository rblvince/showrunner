import { api } from '../api'
import type { DirectionView, QcSummary } from '../types'
import { useResource } from '../useResource'
import { Notice } from './Notice'

/** Where Regia runs: the direction is written there, card by card, not here. */
const REGIA_URL: string = import.meta.env.VITE_REGIA_URL ?? 'http://localhost:5180'

function locksLine(view: DirectionView): string {
  if (!view.found) return 'No direction yet. Write the intent of each shot in Regia, then lock it.'
  return `${view.locked} of ${view.total} shots locked`
}

function qcLine(qc: QcSummary | null): string {
  if (qc === null) return 'No QC yet.'
  if (qc.ok === null) return `Last QC had nothing to check: ${qc.detail}`
  if (qc.ok) return `Last QC passed on ${qc.video}.`
  return `Last QC failed on ${qc.video}: ${qc.failed.join(', ')}`
}

export function DirectionPanel({ episode }: { episode: number }) {
  const view = useResource(`direction/${episode}`, () => api.direction(episode))
  const data = view.data
  const open = data?.found === true && data.locked < data.total

  return (
    <section aria-labelledby="direction-heading" className="mt-6 flex flex-wrap items-start gap-x-8 gap-y-3">
      <div className="space-y-1">
        <h3 id="direction-heading" className="condensed text-xl font-semibold">
          Direction
        </h3>
        {view.error && <Notice tone="error">{view.error}</Notice>}
        {data && (
          <>
            <p className={data.found && !open ? 'font-semibold text-paper-done' : ''}>{locksLine(data)}</p>
            {open && <p className="text-sm text-chalk-dim">The plan stays open until every shot is locked.</p>}
            <p className={data.qc?.ok === false ? 'text-paper-failed' : 'text-chalk-dim'}>{qcLine(data.qc)}</p>
          </>
        )}
      </div>
      <a
        href={REGIA_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-sm border border-rail px-3 py-1.5 font-semibold hover:border-chalk"
      >
        Open in Regia
      </a>
    </section>
  )
}
