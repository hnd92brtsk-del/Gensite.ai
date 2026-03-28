import type {
  ActionResponse,
  Agent,
  Artifact,
  ArtifactContent,
  Project,
  Run,
  RunEvent,
  Settings,
  StageDetail,
  StageSummary,
} from '../types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const api = {
  listProjects: () => request<Project[]>('/projects'),
  getProject: (projectId: number) => request<Project>(`/projects/${projectId}`),
  createProject: (payload: Partial<Project>) =>
    request<Project>('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (projectId: number, payload: Partial<Project>) =>
    request<Project>(`/projects/${projectId}`, { method: 'PUT', body: JSON.stringify(payload) }),

  listRuns: (projectId?: number) =>
    request<Run[]>(projectId ? `/runs?project_id=${projectId}` : '/runs'),
  getRun: (runId: number) => request<Run>(`/runs/${runId}`),
  createRun: (payload: Record<string, unknown>) =>
    request<Run>('/runs', { method: 'POST', body: JSON.stringify(payload) }),
  startRun: (runId: number) => request<ActionResponse>(`/runs/${runId}/start`, { method: 'POST' }),
  pauseRun: (runId: number) => request<ActionResponse>(`/runs/${runId}/pause`, { method: 'POST' }),
  resumeRun: (runId: number) => request<ActionResponse>(`/runs/${runId}/resume`, { method: 'POST' }),
  cancelRun: (runId: number) => request<ActionResponse>(`/runs/${runId}/cancel`, { method: 'POST' }),

  listStages: (runId: number) => request<StageSummary[]>(`/runs/${runId}/stages`),
  getStage: (stageId: number) => request<StageDetail>(`/stages/${stageId}`),
  approveStage: (stageId: number) => request<ActionResponse>(`/stages/${stageId}/approve`, { method: 'POST' }),
  rejectStage: (stageId: number) => request<ActionResponse>(`/stages/${stageId}/reject`, { method: 'POST' }),
  rerunStage: (stageId: number) => request<ActionResponse>(`/stages/${stageId}/rerun`, { method: 'POST' }),
  markStageFailed: (stageId: number) =>
    request<ActionResponse>(`/stages/${stageId}/mark-failed`, { method: 'POST' }),

  listAgents: () => request<Agent[]>('/agents'),
  createAgent: (payload: Partial<Agent>) =>
    request<Agent>('/agents', { method: 'POST', body: JSON.stringify(payload) }),
  updateAgent: (agentId: number, payload: Partial<Agent>) =>
    request<Agent>(`/agents/${agentId}`, { method: 'PUT', body: JSON.stringify(payload) }),

  listArtifacts: (query = '') => request<Artifact[]>(`/artifacts${query}`),
  listRunArtifacts: (runId: number) => request<Artifact[]>(`/runs/${runId}/artifacts`),
  getArtifact: (artifactId: number) => request<Artifact>(`/artifacts/${artifactId}`),
  getArtifactContent: (artifactId: number) => request<ArtifactContent>(`/artifacts/${artifactId}/content`),

  listEvents: (runId: number) => request<RunEvent[]>(`/runs/${runId}/events`),

  getSettings: () => request<Settings>('/settings'),
  updateSettings: (payload: Settings) =>
    request<Settings>('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
}
