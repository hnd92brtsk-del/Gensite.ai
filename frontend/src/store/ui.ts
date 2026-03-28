import { create } from 'zustand'

import type { HeaderAction } from '../types'

type HeaderState = {
  title: string
  subtitle?: string
  status?: string
  actions: HeaderAction[]
}

type UiState = {
  header: HeaderState
  selectedStageByRun: Record<number, number | null>
  setHeader: (header: HeaderState) => void
  clearHeader: () => void
  setSelectedStage: (runId: number, stageId: number | null) => void
}

const defaultHeader: HeaderState = {
  title: 'AI Orchestrator',
  subtitle: 'Local-first orchestration dashboard',
  status: undefined,
  actions: [],
}

export const useUiStore = create<UiState>((set) => ({
  header: defaultHeader,
  selectedStageByRun: {},
  setHeader: (header) => set({ header }),
  clearHeader: () => set({ header: defaultHeader }),
  setSelectedStage: (runId, stageId) =>
    set((state) => ({
      selectedStageByRun: {
        ...state.selectedStageByRun,
        [runId]: stageId,
      },
    })),
}))
