import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { useParams } from 'react-router-dom'

import { usePageHeader } from '../app/use-page-header'
import { Panel } from '../components/Panel'
import { RunLogPanel } from '../components/RunLogPanel'
import { StageInspector } from '../components/StageInspector'
import { StagePipeline } from '../components/StagePipeline'
import { api } from '../lib/api'
import { useUiStore } from '../store/ui'

function runActions(status: string, handlers: Record<string, () => void>) {
  return [
    { label: 'Start', onClick: handlers.start, disabled: status !== 'pending', tone: 'success' as const },
    { label: 'Pause', onClick: handlers.pause, disabled: status !== 'running' },
    { label: 'Resume', onClick: handlers.resume, disabled: status !== 'paused', tone: 'success' as const },
    {
      label: 'Cancel',
      onClick: handlers.cancel,
      disabled: status === 'completed' || status === 'canceled',
      tone: 'danger' as const,
    },
  ]
}

export function RunDetailPage() {
  const { runId } = useParams()
  const runKey = Number(runId)
  const queryClient = useQueryClient()
  const selectedStageId = useUiStore((state) => state.selectedStageByRun[runKey] ?? null)
  const setSelectedStage = useUiStore((state) => state.setSelectedStage)

  const runQuery = useQuery({
    queryKey: ['run', runKey],
    queryFn: () => api.getRun(runKey),
    enabled: Number.isFinite(runKey),
    refetchInterval: 2500,
  })
  const eventsQuery = useQuery({
    queryKey: ['events', runKey],
    queryFn: () => api.listEvents(runKey),
    enabled: Number.isFinite(runKey),
    refetchInterval: 1500,
  })
  const stageDetailQuery = useQuery({
    queryKey: ['stage', selectedStageId],
    queryFn: () => api.getStage(selectedStageId as number),
    enabled: Boolean(selectedStageId),
    refetchInterval: 2500,
  })

  useEffect(() => {
    if (!selectedStageId && runQuery.data?.stages.length) {
      setSelectedStage(runKey, runQuery.data.stages[0].id)
    }
  }, [runKey, runQuery.data?.stages, selectedStageId, setSelectedStage])

  const refreshRunData = () => {
    queryClient.invalidateQueries({ queryKey: ['run', runKey] })
    queryClient.invalidateQueries({ queryKey: ['runs'] })
    queryClient.invalidateQueries({ queryKey: ['events', runKey] })
    if (selectedStageId) {
      queryClient.invalidateQueries({ queryKey: ['stage', selectedStageId] })
    }
  }

  const startRun = useMutation({ mutationFn: () => api.startRun(runKey), onSuccess: refreshRunData })
  const pauseRun = useMutation({ mutationFn: () => api.pauseRun(runKey), onSuccess: refreshRunData })
  const resumeRun = useMutation({ mutationFn: () => api.resumeRun(runKey), onSuccess: refreshRunData })
  const cancelRun = useMutation({ mutationFn: () => api.cancelRun(runKey), onSuccess: refreshRunData })
  const approveStage = useMutation({
    mutationFn: () => api.approveStage(selectedStageId as number),
    onSuccess: refreshRunData,
  })
  const rejectStage = useMutation({
    mutationFn: () => api.rejectStage(selectedStageId as number),
    onSuccess: refreshRunData,
  })
  const rerunStage = useMutation({
    mutationFn: () => api.rerunStage(selectedStageId as number),
    onSuccess: refreshRunData,
  })
  const markFailed = useMutation({
    mutationFn: () => api.markStageFailed(selectedStageId as number),
    onSuccess: refreshRunData,
  })

  const actions = useMemo(
    () =>
      runQuery.data
        ? runActions(runQuery.data.status, {
            start: () => startRun.mutate(),
            pause: () => pauseRun.mutate(),
            resume: () => resumeRun.mutate(),
            cancel: () => cancelRun.mutate(),
          })
        : [],
    [cancelRun, pauseRun, resumeRun, runQuery.data, startRun],
  )

  usePageHeader({
    title: runQuery.data?.project?.name ? `${runQuery.data.project.name} / ${runQuery.data.title}` : 'Run Detail',
    subtitle: runQuery.data?.main_task ?? 'Inspect the full orchestration lifecycle, stage outputs, and event logs.',
    status: runQuery.data?.status,
    actions,
  })

  if (!runQuery.data) {
    return <div className="text-sm text-slate-400">Loading run...</div>
  }

  return (
    <div className="grid gap-6">
      <Panel title="Pipeline" subtitle="Research -> UX -> Design -> Code -> QA with approval-aware state transitions.">
        <StagePipeline
          stages={runQuery.data.stages}
          selectedStageId={selectedStageId}
          onSelectStage={(stageId) => setSelectedStage(runKey, stageId)}
        />
      </Panel>

      <div className="grid gap-6 2xl:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-6">
          <Panel title="Run Context" subtitle="Source task, references, constraints, and operator notes.">
            <div className="grid gap-4">
              <section className="rounded-[24px] border border-white/8 bg-white/4 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Task</h3>
                <p className="mt-3 text-sm text-slate-200">{runQuery.data.main_task}</p>
              </section>
              <section className="rounded-[24px] border border-white/8 bg-white/4 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">References</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-200">{runQuery.data.references_text || 'None'}</p>
              </section>
              <section className="rounded-[24px] border border-white/8 bg-white/4 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">Constraints & Notes</h3>
                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-200">
                  {[runQuery.data.constraints_text, runQuery.data.notes].filter(Boolean).join('\n\n') || 'No additional notes.'}
                </p>
              </section>
            </div>
          </Panel>

          <Panel title="Run Events" subtitle="Chronological event log for stage transitions, approvals, and reruns.">
            <RunLogPanel events={eventsQuery.data ?? []} />
          </Panel>
        </div>

        <StageInspector
          stage={stageDetailQuery.data}
          onApprove={() => approveStage.mutate()}
          onReject={() => rejectStage.mutate()}
          onRerun={() => rerunStage.mutate()}
          onMarkFailed={() => markFailed.mutate()}
        />
      </div>
    </div>
  )
}
