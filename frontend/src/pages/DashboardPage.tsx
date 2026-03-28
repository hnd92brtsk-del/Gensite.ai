import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { usePageHeader } from '../app/use-page-header'
import { EmptyState } from '../components/EmptyState'
import { Panel } from '../components/Panel'
import { ProjectCard } from '../components/ProjectCard'
import { RunCard } from '../components/RunCard'
import { api } from '../lib/api'

export function DashboardPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const projectsQuery = useQuery({ queryKey: ['projects'], queryFn: api.listProjects })
  const runsQuery = useQuery({ queryKey: ['runs'], queryFn: () => api.listRuns(), refetchInterval: 4000 })
  const defaultProjectId = projectsQuery.data?.[0]?.id ?? 1

  const [projectForm, setProjectForm] = useState({
    name: '',
    description: '',
    repo_path: '',
    default_pipeline_template: 'default',
    output_root: '',
  })
  const [runForm, setRunForm] = useState({
    project_id: defaultProjectId,
    title: '',
    main_task: '',
    references_text: '',
    constraints_text: '',
    notes: '',
    pipeline_template: 'default',
  })

  usePageHeader({
    title: 'Projects Dashboard',
    subtitle: 'Create projects, launch new orchestration runs, and monitor recent pipeline activity.',
  })

  const createProject = useMutation({
    mutationFn: api.createProject,
    onSuccess: () => {
      setProjectForm({
        name: '',
        description: '',
        repo_path: '',
        default_pipeline_template: 'default',
        output_root: '',
      })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })

  const createRun = useMutation({
    mutationFn: api.createRun,
    onSuccess: (run) => {
      queryClient.invalidateQueries({ queryKey: ['runs'] })
      navigate(`/runs/${run.id}`)
    },
  })

  const recentRuns = useMemo(() => runsQuery.data?.slice(0, 6) ?? [], [runsQuery.data])

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 2xl:grid-cols-[1.4fr_0.9fr]">
        <Panel title="Projects" subtitle="Seeded sample projects and any new workspaces you create locally.">
          {projectsQuery.data?.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {projectsQuery.data.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState title="No projects yet" description="Create a project to start planning and running orchestration pipelines." />
          )}
        </Panel>

        <Panel title="Quick Create Project" subtitle="Set up a local workspace with defaults for future runs.">
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              createProject.mutate(projectForm)
            }}
          >
            <input
              required
              placeholder="Project name"
              value={projectForm.name}
              onChange={(event) => setProjectForm((current) => ({ ...current, name: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <textarea
              placeholder="Description"
              rows={4}
              value={projectForm.description}
              onChange={(event) => setProjectForm((current) => ({ ...current, description: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <input
              placeholder="Repo path (optional)"
              value={projectForm.repo_path}
              onChange={(event) => setProjectForm((current) => ({ ...current, repo_path: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <input
              placeholder="Default output folder"
              value={projectForm.output_root}
              onChange={(event) => setProjectForm((current) => ({ ...current, output_root: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <button
              type="submit"
              disabled={createProject.isPending}
              className="inline-flex items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/12 px-5 py-3 text-sm font-medium text-cyan-50 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createProject.isPending ? 'Creating...' : 'Create Project'}
            </button>
          </form>
        </Panel>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1fr_1fr]">
        <Panel title="Recent Runs" subtitle="Pipeline activity across your current projects.">
          <div className="grid gap-4">
            {recentRuns.length ? (
              recentRuns.map((run) => <RunCard key={run.id} run={run} />)
            ) : (
              <EmptyState title="No runs yet" description="Start a run to watch the orchestration lifecycle, approvals, logs, and artifacts populate." />
            )}
          </div>
        </Panel>

        <Panel title="Quick Start Run" subtitle="Launch the five-stage Research -> UX -> Design -> Code -> QA pipeline.">
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              createRun.mutate(runForm)
            }}
          >
            <select
              value={runForm.project_id}
              onChange={(event) => setRunForm((current) => ({ ...current, project_id: Number(event.target.value) }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            >
              {(projectsQuery.data ?? []).map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Run title"
              value={runForm.title}
              onChange={(event) => setRunForm((current) => ({ ...current, title: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <textarea
              required
              rows={4}
              placeholder="High-level task"
              value={runForm.main_task}
              onChange={(event) => setRunForm((current) => ({ ...current, main_task: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <textarea
              rows={3}
              placeholder="References"
              value={runForm.references_text}
              onChange={(event) => setRunForm((current) => ({ ...current, references_text: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <textarea
              rows={3}
              placeholder="Constraints"
              value={runForm.constraints_text}
              onChange={(event) => setRunForm((current) => ({ ...current, constraints_text: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <textarea
              rows={2}
              placeholder="Notes"
              value={runForm.notes}
              onChange={(event) => setRunForm((current) => ({ ...current, notes: event.target.value }))}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <button
              type="submit"
              disabled={createRun.isPending}
              className="inline-flex items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3 text-sm font-medium text-emerald-50 transition hover:bg-emerald-500/18 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createRun.isPending ? 'Launching...' : 'Create Run'}
            </button>
          </form>
        </Panel>
      </div>
    </div>
  )
}
