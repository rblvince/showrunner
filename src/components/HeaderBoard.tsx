import { STAGES, STAGE_ORDER } from '../stages'
import { ROW } from './Strip'

/** The stripboard's fixed left panel: one row per stage, named with the gear that does it. */
export function HeaderBoard({ footer = true }: { footer?: boolean }) {
  return (
    <div aria-hidden="true" className="sticky left-0 z-10 w-28 shrink-0 bg-board-deep sm:w-40">
      <div className={`${ROW} px-3 py-2 text-sm text-chalk-dim`}>Episode</div>
      {STAGE_ORDER.map((stage) => (
        <div key={stage} className={`${ROW} border-b border-chalk/10 px-3 py-2`}>
          <span className="block font-semibold">{STAGES[stage].label}</span>
          {STAGES[stage].gear && <span className="block text-xs text-chalk-dim">{STAGES[stage].gear}</span>}
        </div>
      ))}
      {footer && <div className={ROW} />}
    </div>
  )
}
