import { CheckCircle2, RotateCcw, ShieldX, TriangleAlert } from 'lucide-react'

import { formatDateTime } from '../lib/utils'
import type { StageDetail } from '../types'
import { ArtifactList } from './ArtifactList'
import { EmptyState } from './EmptyState'
import { StatusBadge } from './StatusBadge'

type StageInspectorProps = {
  stage?: StageDetail | null
  onApprove?: () => void
  onReject?: () => void
  onRerun?: () => void
  onMarkFailed?: () => void
}

export function StageInspector({
  stage,
  onApprove,
  onReject,
  onRerun,
  onMarkFailed,
}: StageInspectorProps) {
  if (!stage) {
    return (
      <EmptyState
        title="Choose a stage"
        description="Selecting a stage opens its lifecycle details, artifacts, raw output, and operator actions."
      />
    )
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[28px] border border-white/10 bg-slate-950/85 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-xl font-semibold text-white">{stage.name}</h3>
          <StatusBadge status={stage.status} />
        </div>
        <p className="mt-3 text-sm text-slate-400">{stage.output_summary || 'No summary generated yet.'}</p>

        <dl className="mt-5 grid gap-3 text-sm">
          <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-500">Agent</dt>
            <dd className="mt-1 text-slate-100">{stage.assigned_agent?.name ?? 'Unassigned'}</dd>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-500">Provider / Model</dt>
            <dd className="mt-1 text-slate-100">
              {stage.provider_name} / {stage.model_name}
            </dd>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-500">Timing</dt>
            <dd className="mt-1 text-slate-100">
              Started {formatDateTime(stage.started_at)} | Ended {formatDateTime(stage.ended_at)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onApprove}
            disabled={stage.status !== 'waiting_for_approval'}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-100 transition hover:bg-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 className="size-4" />
            Approve
          </button>
          <button
            type="button"
            onClick={onReject}
            disabled={stage.status !== 'waiting_for_approval'}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-100 transition hover:bg-amber-500/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShieldX className="size-4" />
            Reject
          </button>
          <button
            type="button"
            onClick={onRerun}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10"
          >
            <RotateCcw className="size-4" />
            Rerun
          </button>
          <button
            type="button"
            onClick={onMarkFailed}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-100 transition hover:bg-rose-500/15"
          >
            <TriangleAlert className="size-4" />
            Mark Failed
          </button>
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-slate-950/85 p-5">
        <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">Output Artifacts</h4>
        <div className="mt-4">
          <ArtifactList artifacts={stage.output_artifacts} />
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-slate-950/85 p-5">
        <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">Input Artifacts</h4>
        <div className="mt-4">
          <ArtifactList artifacts={stage.input_artifacts} />
        </div>
      </section>

      <section className="rounded-[28px] border border-white/10 bg-slate-950/85 p-5">
        <h4 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">Raw Response</h4>
        <pre className="mt-4 overflow-auto whitespace-pre-wrap rounded-3xl border border-white/8 bg-black/30 p-4 text-sm text-slate-200">
          {stage.raw_response_text || 'No raw response yet.'}
        </pre>
      </section>
    </div>
  )
}
