import type { RunEvent } from '../types'

const toneByLevel: Record<string, string> = {
  info: 'text-slate-300',
  warning: 'text-amber-100',
  error: 'text-rose-100',
}

export function RunLogPanel({ events }: { events: RunEvent[] }) {
  return (
    <div className="space-y-3">
      {events.map((event) => (
        <article key={event.id} className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs uppercase tracking-[0.18em] text-slate-500">
            <span>{new Date(event.created_at).toLocaleString()}</span>
            <span className={toneByLevel[event.level] ?? toneByLevel.info}>{event.level}</span>
          </div>
          <p className="mt-2 text-sm text-slate-100">{event.message}</p>
        </article>
      ))}
    </div>
  )
}
