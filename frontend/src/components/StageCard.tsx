import { Clock4, FileText, ShieldCheck } from 'lucide-react'

import { cn, formatDateTime, truncate } from '../lib/utils'
import type { StageSummary } from '../types'
import { StatusBadge } from './StatusBadge'

type StageCardProps = {
  stage: StageSummary
  selected?: boolean
  onClick?: () => void
}

export function StageCard({ stage, selected, onClick }: StageCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'min-w-[270px] rounded-[28px] border p-4 text-left transition',
        selected
          ? 'border-cyan-400/35 bg-cyan-400/12 shadow-[0_18px_45px_rgba(8,145,178,0.2)]'
          : 'border-white/10 bg-slate-950/80 hover:border-white/20 hover:bg-white/5',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Stage {stage.order_index + 1}</p>
          <h3 className="mt-2 text-lg font-semibold text-white">{stage.name}</h3>
        </div>
        <StatusBadge status={stage.status} />
      </div>

      <div className="mt-4 space-y-2 text-sm text-slate-400">
        <p className="font-medium text-slate-200">{stage.assigned_agent?.name ?? 'Unassigned agent'}</p>
        <p>
          {stage.provider_name} / {stage.model_name}
        </p>
        <p>{truncate(stage.output_summary || 'No output summary yet.', 110)}</p>
      </div>

      <div className="mt-5 grid gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Clock4 className="size-3.5" />
          <span>{formatDateTime(stage.started_at)}</span>
        </div>
        <div className="flex items-center gap-2">
          <FileText className="size-3.5" />
          <span>{stage.artifact_count} artifacts</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-3.5" />
          <span>{stage.requires_approval ? 'Approval required' : 'Auto-advance enabled'}</span>
        </div>
      </div>
    </button>
  )
}
