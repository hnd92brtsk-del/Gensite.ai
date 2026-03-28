import { cn } from '../lib/utils'

const toneByStatus: Record<string, string> = {
  pending: 'border-slate-500/20 bg-slate-400/10 text-slate-200',
  running: 'border-sky-500/20 bg-sky-500/12 text-sky-100',
  waiting_for_approval: 'border-amber-500/20 bg-amber-500/12 text-amber-100',
  completed: 'border-emerald-500/20 bg-emerald-500/12 text-emerald-100',
  failed: 'border-rose-500/20 bg-rose-500/12 text-rose-100',
  skipped: 'border-slate-500/20 bg-slate-500/10 text-slate-300',
  paused: 'border-fuchsia-500/20 bg-fuchsia-500/12 text-fuchsia-100',
  canceled: 'border-rose-500/20 bg-rose-500/12 text-rose-100',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]',
        toneByStatus[status] ?? toneByStatus.pending,
      )}
    >
      {status.replaceAll('_', ' ')}
    </span>
  )
}
