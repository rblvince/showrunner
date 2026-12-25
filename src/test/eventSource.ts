import { vi } from 'vitest'

/** A stand-in for the browser's EventSource: tests push named events into the open streams. */
export class FakeEventSource {
  static open: FakeEventSource[] = []
  readonly url: string
  closed = false
  private listeners: Record<string, ((event: MessageEvent) => void)[]> = {}

  constructor(url: string) {
    this.url = url
    FakeEventSource.open = [...FakeEventSource.open, this]
  }

  addEventListener(name: string, listener: (event: MessageEvent) => void) {
    this.listeners = { ...this.listeners, [name]: [...(this.listeners[name] ?? []), listener] }
  }

  close() {
    this.closed = true
    FakeEventSource.open = FakeEventSource.open.filter((s) => s !== this)
  }

  emit(name: string, data: unknown) {
    for (const listener of this.listeners[name] ?? []) listener(new MessageEvent(name, { data: JSON.stringify(data) }))
  }
}

export function fakeEventSource() {
  FakeEventSource.open = []
  vi.stubGlobal('EventSource', FakeEventSource)
  return FakeEventSource
}
