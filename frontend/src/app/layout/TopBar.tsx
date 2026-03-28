import { Play, Pause, RefreshCcw, Square } from 'lucide-react'

import { cn } from '../../lib/utils'
import { StatusBadge } from '../../components/StatusBadge'
import { useUiStore } from '../../store/ui'

const iconMap = {
  Start: Play,
  Pause: Pause,
  Resume: RefreshCcw,
  Cancel: Square,
}

export function TopBar() {
  const header = useUiStore((state) => state.header)

  return (
    <header className="sticky top-0 z-10 border-b border-white/8 bg-slate-950/85 px-4 py-4 backdrop-blur sm:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-slate-500">Current Workspace</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-white">{header.title}</h2>
            {header.status ? <StatusBadge status={header.status} /> : null}
          </div>
          {header.subtitle ? <p className="mt-2 text-sm text-slate-400">{header.subtitle}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {header.actions.map((action) => {
            const Icon = iconMap[action.label as keyof typeof iconMap]
            return (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                disabled={action.disabled}
                className={cn(
                  'inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
                  action.tone === 'danger'
                    ? 'border-rose-500/20 bg-rose-500/10 text-rose-100 hover:bg-rose-500/15'
                    : action.tone === 'success'
                      ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/15'
                      : 'border-white/10 bg-white/6 text-slate-200 hover:bg-white/10',
                )}
              >
                {Icon ? <Icon className="size-4" /> : null}
                {action.label}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
