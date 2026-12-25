import { useState } from 'react'
import { searchArchive } from '../api'
import type { ArchiveHit } from '../types'
import { Notice } from './Notice'

const MAX_QUERY = 500 // Moviola's limit

type Result = { query: string; hits: ArchiveHit[] } | { error: string } | null

function Hit({ hit }: { hit: ArchiveHit }) {
  return (
    <li className="rounded-sm bg-paper-todo p-4 text-ink">
      <h3 className="condensed text-xl font-bold leading-tight">{hit.title}</h3>
      <p className="text-sm text-ink-soft">
        {hit.section}, {Math.round(hit.similarity * 100)}% match
      </p>
      <p className="mt-2 max-w-prose whitespace-pre-line">{hit.text}</p>
    </li>
  )
}

/** Searches Moviola's scene archive: how other films staged the moment you are writing. */
export function Archive() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<Result>(null)
  const [searching, setSearching] = useState(false)

  const search = async () => {
    const words = query.trim()
    if (!words) return
    setSearching(true)
    try {
      setResult({ query: words, hits: await searchArchive(words) })
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : String(error) })
    } finally {
      setSearching(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-8">
      <div>
        <h1 className="condensed text-3xl font-bold">Archive</h1>
        <p className="text-chalk-dim">Describe a moment. Moviola finds the scenes in its films that come closest.</p>
      </div>
      <form
        role="search"
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void search()
        }}
      >
        <input
          type="search"
          aria-label="Search the archive"
          placeholder="a lie told at dinner"
          maxLength={MAX_QUERY}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-w-0 flex-1 rounded-sm bg-paper-todo px-3 py-1.5 text-ink placeholder:text-ink-soft"
        />
        <button
          type="submit"
          disabled={searching}
          className="rounded-sm bg-chalk px-3 py-1.5 font-semibold text-ink enabled:hover:bg-white disabled:opacity-50"
        >
          Search
        </button>
      </form>
      {result && 'error' in result && <Notice tone="error">{result.error}</Notice>}
      {result && 'hits' in result && result.hits.length === 0 && (
        <Notice>No scene in the archive comes close. Try other words.</Notice>
      )}
      {result && 'hits' in result && result.hits.length > 0 && (
        <ol aria-label={`Scenes close to “${result.query}”`} className="space-y-3">
          {result.hits.map((hit) => (
            <Hit key={`${hit.document_id}-${hit.section}`} hit={hit} />
          ))}
        </ol>
      )}
    </main>
  )
}
