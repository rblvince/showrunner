import { useState } from 'react'
import { api } from '../api'
import { useActiveRun } from '../useActiveRun'
import { useResource } from '../useResource'
import { HeaderBoard } from './HeaderBoard'
import { Notice } from './Notice'
import { RunProgress } from './RunProgress'
import { Strip } from './Strip'

export function Board() {
  const board = useResource('episodes', api.episodes)
  const { active, refresh } = useActiveRun(board.reload)
  const [startError, setStartError] = useState<string>()

  const run = (n: number) => {
    setStartError(undefined)
    api.startRun(n, { gate: true, judge: false, voices: false, qc: false }).then(refresh, (e: Error) => setStartError(e.message))
  }

  return (
    <main className="px-6 py-8">
      <h1 className="condensed text-3xl font-bold">The board</h1>
      <p className="mt-1 max-w-prose text-chalk-dim">
        Every episode, stage by stage. The ring marks what to do next.
      </p>
      <div className="mt-4 space-y-2">
        {board.error && <Notice tone="error">{board.error}</Notice>}
        {startError && <Notice tone="error">{startError}</Notice>}
        {active && <RunProgress run={active} />}
      </div>
      {board.data && board.data.length === 0 && (
        <Notice>No episodes yet. Add one under the series folder and it appears here.</Notice>
      )}
      {board.data && board.data.length > 0 && (
        <div className="mt-6 flex w-fit max-w-full overflow-x-auto rounded-sm bg-board p-3 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]">
          <HeaderBoard />
          <div className="flex gap-1.5">
            {board.data.map((episode) => (
              <Strip
                key={episode.number}
                episode={episode}
                running={active?.episode === episode.number}
                busy={active !== null}
                onRun={() => run(episode.number)}
              />
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
