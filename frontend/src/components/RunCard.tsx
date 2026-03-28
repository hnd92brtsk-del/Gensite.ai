import { Clock3, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

import { formatDateTime, truncate } from '../lib/utils'
import type { Run } from '../types'
import { StatusBadge } from './StatusBadge'

export function RunCard({ run }: { run: Run }) {
  return (
    <article className="rounded-[24px] border border-white/10 bg-slate-950/80 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-white">{run.title}</h3>
            <StatusBadge status={run.status} />
          </div>
          <p className="mt-2 text-sm text-slate-400">{truncate(run.main_task, 132)}</p>
        </div>
        <Link
          to={`/runs/${run.id}`}
          className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"
        >
          <PlayCircle className="size-4" />
          Open Run
        </Link>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Project</p>
          <p className="mt-2 text-sm font-medium text-slate-100">{run.project?.name ?? `Project #${run.project_id}`}</p>
        </div>
        <div className="rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Progress</p>
          <p className="mt-2 text-sm font-medium text-slate-100">
            {run.completed_stage_count}/{run.stage_count} stages complete
          </p>
        </div>
        <div className="rounded-2xl border border-white/6 bg-white/3 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Updated</p>
          <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-slate-100">
            <Clock3 className="size-4 text-slate-500" />
            {formatDateTime(run.updated_at)}
          </p>
        </div>
      </div>
    </article>
  )
}
