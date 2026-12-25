import { api } from '../api'
import { pretty } from '../format'
import { useResource } from '../useResource'
import { Notice } from './Notice'

export function ReportView({ episode, runId, name }: { episode: number; runId: string; name: string }) {
  const report = useResource(`${episode}/${runId}/${name}`, () => api.report(episode, runId, name))
  return (
    <section aria-label={`Report ${name}`} className="min-w-0">
      <h3 className="condensed text-lg font-semibold">{name}</h3>
      {report.error && <Notice tone="error">{report.error}</Notice>}
      {report.data !== undefined && (
        <pre className="mt-2 max-h-[60vh] overflow-auto whitespace-pre-wrap break-words rounded-sm bg-paper-todo p-4 text-[0.8rem] leading-relaxed text-ink">
          {pretty(name, report.data) || 'This report is empty.'}
        </pre>
      )}
    </section>
  )
}
