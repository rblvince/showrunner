import { api } from '../api'
import type { Decision, Note } from '../types'
import { useSaved } from '../useSaved'
import { Notice } from './Notice'

const CHOICES: { decision: Decision; label: string }[] = [
  { decision: 'keep', label: 'Keep' },
  { decision: 'dismiss', label: 'Dismiss' },
]

function tally(notes: Note[]): string {
  const left = notes.filter((n) => n.decision === null).length
  return left === 0 ? `All ${notes.length} decided` : `${left} of ${notes.length} left to decide`
}

export function NotesPanel({ episode }: { episode: number }) {
  const view = useSaved(`notes/${episode}`, () => api.notes(episode))
  const notes = view.data?.notes ?? []

  const decide = (note: Note, decision: Decision) =>
    view.save(() => api.triage(episode, note.key, note.decision === decision ? null : decision))

  return (
    <section aria-labelledby="notes-heading" className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <h3 id="notes-heading" className="condensed text-xl font-semibold">
          Red Pen's notes
        </h3>
        {notes.length > 0 && <p className="text-sm text-chalk-dim">{tally(notes)}</p>}
      </div>
      {view.error && <Notice tone="error">{view.error}</Notice>}
      {view.data && view.data.run_id === null && (
        <p className="text-chalk-dim">No critique yet. Run the chain and Red Pen reads the script.</p>
      )}
      {view.data?.run_id && notes.length === 0 && (
        <p className="text-chalk-dim">Red Pen found nothing to mark in the last critique.</p>
      )}
      <ul className="space-y-2">
        {notes.map((note) => (
          <NoteCard key={note.key} note={note} onDecide={(d) => void decide(note, d)} />
        ))}
      </ul>
    </section>
  )
}

function NoteCard({ note, onDecide }: { note: Note; onDecide: (decision: Decision) => void }) {
  const dismissed = note.decision === 'dismiss'
  const kept = note.decision === 'keep'
  return (
    <li
      aria-label={`${note.label}, scene ${note.scene}`}
      className={`rounded-sm border-l-4 bg-paper-todo px-3 py-2 text-ink ${kept ? 'border-grease' : 'border-transparent'} ${dismissed ? 'opacity-55' : ''}`}
    >
      <p className="text-xs text-ink-soft">
        {note.source === 'rules' ? 'Rules' : 'Judge'}, scene {note.scene}
      </p>
      <p className={`font-semibold ${dismissed ? 'line-through' : ''}`}>{note.label}</p>
      {note.quote && <p className="italic">“{note.quote}”</p>}
      {note.message && <p className="text-sm text-ink-soft">{note.message}</p>}
      <div className="mt-2 flex gap-2">
        {CHOICES.map(({ decision, label }) => {
          const pressed = note.decision === decision
          return (
            <button
              key={decision}
              type="button"
              aria-pressed={pressed}
              onClick={() => onDecide(decision)}
              className={`rounded-sm border border-ink px-2 py-0.5 text-sm font-semibold ${pressed ? 'bg-ink text-chalk' : 'hover:bg-white'}`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </li>
  )
}
