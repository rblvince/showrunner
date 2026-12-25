import { api } from '../api'
import { useSaved } from '../useSaved'
import { Notice } from './Notice'

const seconds = (s: number | null | undefined) => (s == null ? '—' : `${s}s`)

export function PlanPanel({ episode, onChange }: { episode: number; onChange: () => void }) {
  const view = useSaved(`plan/${episode}`, () => api.plan(episode))
  const plan = view.data

  const approve = async (approved: boolean) => {
    if (await view.save(() => api.approvePlan(episode, approved))) onChange()
  }

  return (
    <section aria-labelledby="plan-heading" className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <h3 id="plan-heading" className="condensed text-xl font-semibold">
          Shot plan
        </h3>
        {plan?.approved && <p className="font-semibold text-paper-done">Approved</p>}
      </div>
      {view.error && <Notice tone="error">{view.error}</Notice>}
      {plan && plan.run_id === null && (
        <p className="text-chalk-dim">No shot plan yet. Run the chain and Shot Caller routes the shots.</p>
      )}
      {plan?.run_id && (
        <>
          <table className="w-full text-left text-sm">
            <thead className="text-chalk-dim">
              <tr>
                <th className="py-1 pr-3 font-normal">Shot</th>
                <th className="py-1 pr-3 font-normal">Route</th>
                <th className="py-1 pr-3 font-normal">Planned</th>
                <th className="py-1 pr-3 font-normal">Built</th>
                <th className="py-1 font-normal">Why</th>
              </tr>
            </thead>
            <tbody>
              {plan.shots.map((shot) => (
                <tr key={shot.id} className="border-t border-rail">
                  <td className="py-1 pr-3 font-semibold">{shot.id}</td>
                  <td className="py-1 pr-3">{shot.route ?? '—'}</td>
                  <td className="py-1 pr-3">{seconds(shot.planned_s)}</td>
                  <td className="py-1 pr-3">{seconds(shot.built_s)}</td>
                  <td className="py-1 text-chalk-dim">{shot.reasons?.join('; ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {plan.drift.length > 0 && (
            <ul className="space-y-1 rounded-sm bg-paper-partial px-3 py-2 text-sm text-ink">
              {plan.drift.map((d) => (
                <li key={`${d.shot}-${d.kind}`}>{`${d.shot}: ${d.message}`}</li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => void approve(!plan.approved)}
            className={`rounded-sm px-3 py-1.5 font-semibold ${plan.approved ? 'border border-chalk-dim text-chalk hover:border-chalk' : 'bg-chalk text-ink hover:bg-white'}`}
          >
            {plan.approved ? 'Withdraw approval' : 'Approve this plan'}
          </button>
        </>
      )}
    </section>
  )
}
