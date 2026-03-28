import type { StageSummary } from '../types'
import { EmptyState } from './EmptyState'
import { StageCard } from './StageCard'

type StagePipelineProps = {
  stages: StageSummary[]
  selectedStageId?: number | null
  onSelectStage: (stageId: number) => void
}

export function StagePipeline({ stages, selectedStageId, onSelectStage }: StagePipelineProps) {
  if (stages.length === 0) {
    return (
      <EmptyState
        title="No stages generated yet"
        description="Once a run is created, the default pipeline will appear here so operators can inspect and control the lifecycle."
      />
    )
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {stages.map((stage) => (
        <StageCard
          key={stage.id}
          stage={stage}
          selected={stage.id === selectedStageId}
          onClick={() => onSelectStage(stage.id)}
        />
      ))}
    </div>
  )
}
