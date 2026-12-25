import { useState } from 'react'
import { useResource } from './useResource'

export interface Saved<T> {
  data: T | undefined
  error: string | undefined
  /** Runs a change on Backlot and shows what it answers; a failure is kept in `error`. */
  save: (change: () => Promise<T>) => Promise<boolean>
}

/** A resource the user changes: the latest answer from Backlot replaces what was loaded. */
export function useSaved<T>(key: string, load: () => Promise<T>): Saved<T> {
  const loaded = useResource(key, load)
  const [saved, setSaved] = useState<{ key: string; data?: T; error?: string }>({ key })
  const fresh = saved.key === key

  const save = async (change: () => Promise<T>) => {
    try {
      const data = await change()
      setSaved({ key, data })
      return true
    } catch (error: unknown) {
      setSaved((s) => ({ ...s, key, error: error instanceof Error ? error.message : String(error) }))
      return false
    }
  }

  return {
    data: (fresh ? saved.data : undefined) ?? loaded.data,
    error: (fresh ? saved.error : undefined) ?? loaded.error,
    save,
  }
}
