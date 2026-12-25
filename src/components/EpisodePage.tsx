import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import type { RunOptions } from '../types'
import { useActiveRun } from '../useActiveRun'
import { useResource } from '../useResource'
import { DirectionPanel } from './DirectionPanel'
import { HeaderBoard } from './HeaderBoard'
import { Notice } from './Notice'
import { RunProgress } from './RunProgress'
import { NotesPanel } from './NotesPanel'
import { PlanPanel } from './PlanPanel'
import { ReportView } from './ReportView'
import { RunForm } from './RunForm'
import { RunHistory } from './RunHistory'
import { Strip } from './Strip'
import { TakesPanel } from './TakesPanel'

export function EpisodePage() {
  const n = Number(useParams().n)
  const [params, setParams] = useSearchParams()
  const episode = useResource(`episode/${n}`, () => api.episode(n))
  const runs = useResource(`runs/${n}`, () => api.runs(n))
  const reloadAll = () => {
    episode.reload()
    runs.reload()
  }
  const { active, refresh } = useActiveRun(reloadAll)
  const [startError, setStartError] = useState<string>()
  const runId = params.get('run') ?? undefined
  const report = params.get('report') ?? undefined

  const run = (options: RunOptions) => {
    setStartError(undefined)
    api.startRun(n, options).then(refresh, (e: Error) => setStartError(e.message))
  }

  return (
    <main className="px-6 py-8">
      <Link to="/" className="text-sm text-chalk-dim hover:text-chalk">
        Back to the board
      </Link>
      {episode.error && <Notice tone="error">{episode.error}</Notice>}
      {episode.data && (
        <>
          <h1 className="condensed mt-2 text-3xl font-bold">
            Episode {episode.data.number}: {episode.data.title}
          </h1>
          <div className="mt-6 flex flex-col gap-8 lg:flex-row">
            <div className="flex w-fit shrink-0 self-start rounded-sm bg-board p-3">
              <HeaderBoard footer={false} />
              <Strip episode={episode.data} running={active?.episode === n} busy={active !== null} linked={false} />
            </div>
            <div className="w-full max-w-md shrink-0 space-y-4">
              <RunForm busy={active !== null} onRun={run} />
              {startError && <Notice tone="error">{startError}</Notice>}
              {active && <RunProgress run={active} />}
              <h2 className="condensed text-xl font-semibold">Runs</h2>
              {runs.error && <Notice tone="error">{runs.error}</Notice>}
              {runs.data && (
                <RunHistory
                  runs={runs.data}
                  selected={{ runId, report }}
                  onSelect={(id, name) => setParams({ run: id, report: name })}
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              {runId && report ? (
                <ReportView episode={n} runId={runId} name={report} />
              ) : (
                <p className="text-chalk-dim">Pick a report from a run to read it here.</p>
              )}
            </div>
          </div>
          <section
            key={episode.data.latest_run ?? 'none'}
            aria-labelledby="calls-heading"
            className="mt-12 border-t border-rail pt-8"
          >
            <h2 id="calls-heading" className="condensed text-2xl font-bold">
              Your calls
            </h2>
            <p className="mt-1 max-w-prose text-chalk-dim">
              The gears suggest; you decide. Choices are kept with the episode and survive the next run.
            </p>
            <DirectionPanel episode={n} />
            <div className="mt-6 grid gap-10 xl:grid-cols-3">
              <NotesPanel episode={n} />
              <PlanPanel episode={n} onChange={reloadAll} />
              <TakesPanel episode={n} busy={active !== null} onChange={reloadAll} />
            </div>
          </section>
        </>
      )}
    </main>
  )
}
