export type Project = {
  id: number
  name: string
  description: string
  repo_path: string
  default_pipeline_template: string
  output_root: string
  created_at: string
  updated_at: string
}

export type Agent = {
  id: number
  key: string
  name: string
  role: string
  provider_name: string
  model_name: string
  system_prompt: string
  temperature: number
  requires_approval: boolean
  is_enabled: boolean
  created_at: string
  updated_at: string
}

export type Artifact = {
  id: number
  project_id: number
  run_id: number
  stage_id: number | null
  kind: string
  title: string
  file_path: string
  content_type: string
  created_at: string
}

export type StageSummary = {
  id: number
  run_id: number
  order_index: number
  key: string
  name: string
  status: string
  provider_name: string
  model_name: string
  output_summary: string
  started_at: string | null
  ended_at: string | null
  requires_approval: boolean
  approved_by_user: boolean | null
  approval_timestamp: string | null
  artifact_count: number
  assigned_agent: Agent | null
}

export type Run = {
  id: number
  project_id: number
  title: string
  main_task: string
  references_text: string
  constraints_text: string
  notes: string
  pipeline_template: string
  status: string
  created_at: string
  updated_at: string
  started_at: string | null
  ended_at: string | null
  project?: Project | null
  stage_count: number
  completed_stage_count: number
  waiting_stage_count: number
  stages: StageSummary[]
}

export type StageDetail = {
  id: number
  run_id: number
  order_index: number
  key: string
  name: string
  status: string
  provider_name: string
  model_name: string
  input_snapshot_json: Record<string, unknown> | null
  output_summary: string
  raw_response_text: string
  started_at: string | null
  ended_at: string | null
  requires_approval: boolean
  approved_by_user: boolean | null
  approval_timestamp: string | null
  assigned_agent: Agent | null
  input_artifacts: Artifact[]
  output_artifacts: Artifact[]
}

export type RunEvent = {
  id: number
  run_id: number
  stage_id: number | null
  level: string
  message: string
  metadata_json: Record<string, unknown> | null
  created_at: string
}

export type ArtifactContent = {
  artifact: Artifact
  content: string
}

export type Settings = {
  mock_mode: boolean
  openai_api_key: string
  anthropic_api_key: string
  gemini_api_key: string
  local_openai_base_url: string
  artifact_root: string
  default_output_folder: string
}

export type ActionResponse = {
  success: boolean
  message: string
}

export type HeaderAction = {
  label: string
  onClick?: () => void
  disabled?: boolean
  tone?: 'default' | 'danger' | 'success'
}
