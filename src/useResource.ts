import { useCallback, useEffect, useRef, useState } from 'react'

export interface Resource<T> {
  data: T | undefined
  error: string | undefined
  reload: () => void
}

/** Loads `load()` whenever `key` changes; `reload` fetches again without clearing what is shown. */
export function useResource<T>(key: string, load: () => Promise<T>): Resource<T> {
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key })
  const [version, setVersion] = useState(0)
  const loader = useRef(load)

  useEffect(() => {
    loader.current = load
  })

  useEffect(() => {
    let current = true
    loader.current().then(
      (data) => current && setState({ key, data }),
      (error: unknown) =>
        current && setState((s) => ({ ...s, key, error: error instanceof Error ? error.message : String(error) })),
    )
    return () => {
      current = false
    }
  }, [key, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const fresh = state.key === key
  return { data: fresh ? state.data : undefined, error: fresh ? state.error : undefined, reload }
}
