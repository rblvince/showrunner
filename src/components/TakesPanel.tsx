import { useState } from 'react'
import { api, takeUrl } from '../api'
import type { Take } from '../types'
import { useSaved } from '../useSaved'
import { Notice } from './Notice'

interface Props {
  episode: number
  busy: boolean
  onChange: () => void
}

function byLine(takes: Take[]): [string, Take[]][] {
  const lines = new Map<string, Take[]>()
  for (const take of takes) lines.set(take.line, [...(lines.get(take.line) ?? []), take])
  return [...lines.entries()]
}

export function TakesPanel({ episode, busy, onChange }: Props) {
  const view = useSaved(`takes/${episode}`, () => api.takes(episode))

  const [picking, setPicking] = useState<string | null>(null)

  const pick = async (take: Take) => {
    setPicking(`${take.line}#${take.n}`)
    const done = await view.save(() => api.pickTake(episode, take.line, take.n))
    setPicking(null)
    if (done) onChange()
  }

  return (
    <section aria-labelledby="takes-heading" className="space-y-3">
      <h3 id="takes-heading" className="condensed text-xl font-semibold">
        Voice takes
      </h3>
      {view.error && <Notice tone="error">{view.error}</Notice>}
      {picking && <Notice tone="info">Putting take {picking.split('#')[1]} of {picking.split('#')[0]} in the cut…</Notice>}
      {view.data?.length === 0 && (
        <p className="text-chalk-dim">No takes recorded. Tick “Record voice takes” and run the chain.</p>
      )}
      {byLine(view.data ?? []).map(([line, takes]) => (
        <fieldset key={line} aria-label={`Line ${line}`} className="rounded-sm bg-board p-3">
          <legend className="sr-only">Line {line}</legend>
          <p className="condensed font-semibold">{line}</p>
          <ul className="mt-2 space-y-2">
            {takes.map((take) => (
              <TakeRow key={take.n} episode={episode} take={take} busy={busy || picking !== null} onPick={() => void pick(take)} />
            ))}
          </ul>
        </fieldset>
      ))}
    </section>
  )
}

function TakeRow({ episode, take, busy, onPick }: { episode: number; take: Take; busy: boolean; onPick: () => void }) {
  return (
    <li className="flex flex-wrap items-center gap-3">
      <span className="w-14 text-sm">Take {take.n}</span>
      <audio controls preload="none" src={takeUrl(episode, take.wav)} className="h-8" />
      <span className="text-sm text-chalk-dim">
        {take.seconds.toFixed(1)}s at {take.speed}×
      </span>
      {take.fits === false && <span className="text-sm text-paper-failed">too long for its shot</span>}
      {take.picked ? (
        <span className="rounded-sm bg-paper-done px-2 py-0.5 text-sm font-semibold text-ink">In the cut</span>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={onPick}
          className="rounded-sm border border-chalk-dim px-2 py-0.5 text-sm enabled:hover:border-chalk disabled:cursor-not-allowed disabled:opacity-50"
        >
          Use take {take.n}
        </button>
      )}
    </li>
  )
}
