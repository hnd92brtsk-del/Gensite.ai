import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { usePageHeader } from '../app/use-page-header'
import { EmptyState } from '../components/EmptyState'
import { Panel } from '../components/Panel'
import { RunCard } from '../components/RunCard'
import { api } from '../lib/api'

export function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const projectQuery = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => api.getProject(Number(projectId)),
    enabled: Boolean(projectId),
  })
  const runsQuery = useQuery({
    queryKey: ['runs', 'project', projectId],
    queryFn: () => api.listRuns(Number(projectId)),
    enabled: Boolean(projectId),
  })

  const [runForm, setRunForm] = useState({
    title: '',
    main_task: '',
    references_text: '',
    constraints_text: '',
    notes: '',
    pipeline_template: 'default',
  })

  usePageHeader({
    title: projectQuery.data?.name ?? 'Project Detail',
    subtitle: projectQuery.data?.description ?? 'Project summary, defaults, and recent orchestration runs.',
  })

  const createRun = useMutation({
    mutationFn: api.createRun,
    onSuccess: (run) => {
      queryClient.invalidateQueries({ queryKey: ['runs'] })
      navigate(`/runs/${run.id}`)
    },
  })

  if (!projectQuery.data) {
    return <div className="text-sm text-slate-400">Loading project...</div>
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Project Info" subtitle="Persistent defaults for new orchestration runs in this workspace.">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-white/8 bg-white/4 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Default Pipeline</p>
              <p className="mt-2 text-lg font-semibold text-white">{projectQuery.data.default_pipeline_template}</p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-white/4 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Linked Repo</p>
              <p className="mt-2 break-all text-sm text-slate-200">{projectQuery.data.repo_path || 'Not linked'}</p>
            </div>
            <div className="rounded-[24px] border border-white/8 bg-white/4 p-5 md:col-span-2">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Artifact Directory</p>
              <p className="mt-2 break-all text-sm text-slate-200">{projectQuery.data.output_root || 'Uses global output root'}</p>
            </div>
          </div>
        </Panel>

        <Panel title="Start New Run" subtitle="Launch the default pipeline using this project as the workspace anchor.">
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              createRun.mutate({
                project_id: projectQuery.data.id,
                ...runForm,
              })
            }}
          >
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

      <Panel title="Project Runs" subtitle="Recent orchestration history for this project.">
        <div className="grid gap-4">
          {runsQuery.data?.length ? (
            runsQuery.data.map((run) => <RunCard key={run.id} run={run} />)
          ) : (
            <EmptyState title="No runs yet" description="This project is ready for its first orchestration run." />
          )}
        </div>
      </Panel>
    </div>
  )
}
