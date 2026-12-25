import { useState } from 'react'
import type { RunOptions } from '../types'

const CHOICES: { key: keyof RunOptions; label: string; note: string }[] = [
  { key: 'gate', label: 'Stop at continuity errors', note: 'Chekhov blocks the rest of the chain.' },
  { key: 'judge', label: "Ask Red Pen's judge", note: 'Sends the script to an outside model.' },
  { key: 'voices', label: 'Record voice takes', note: 'Take Two runs locally and takes minutes.' },
  { key: 'qc', label: 'Check the newest export', note: 'Local ffmpeg looks for held frames, loudness and the loop seam.' },
]

export function RunForm({ busy, onRun }: { busy: boolean; onRun: (options: RunOptions) => void }) {
  const [options, setOptions] = useState<RunOptions>({ gate: true, judge: false, voices: false, qc: false })
  return (
    <form
      className="rounded-sm bg-board p-4"
      onSubmit={(e) => {
        e.preventDefault()
        onRun(options)
      }}
    >
      <fieldset className="space-y-2">
        <legend className="condensed mb-2 text-lg font-semibold">Run the chain</legend>
        {CHOICES.map(({ key, label, note }) => (
          <label key={key} className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1 accent-paper-partial"
              checked={options[key]}
              onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
            />
            <span>
              {label}
              <span className="block text-sm text-chalk-dim">{note}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <button
        type="submit"
        disabled={busy}
        className="mt-4 rounded-sm bg-chalk px-3 py-1.5 font-semibold text-ink enabled:hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? 'A run is in progress' : 'Run the chain'}
      </button>
    </form>
  )
}
