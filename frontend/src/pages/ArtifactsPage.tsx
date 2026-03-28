import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

import { usePageHeader } from '../app/use-page-header'
import { ArtifactList } from '../components/ArtifactList'
import { ArtifactViewer } from '../components/ArtifactViewer'
import { EmptyState } from '../components/EmptyState'
import { Panel } from '../components/Panel'
import { api } from '../lib/api'

export function ArtifactsPage() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | 'all'>('all')
  const [selectedRunId, setSelectedRunId] = useState<number | 'all'>('all')
  const [kind, setKind] = useState('all')
  const [selectedArtifactId, setSelectedArtifactId] = useState<number | null>(null)

  const projectsQuery = useQuery({ queryKey: ['projects'], queryFn: api.listProjects })
  const runsQuery = useQuery({
    queryKey: ['runs', 'artifacts', selectedProjectId],
    queryFn: () => api.listRuns(selectedProjectId === 'all' ? undefined : selectedProjectId),
  })

  const artifactQueryString = useMemo(() => {
    const params = new URLSearchParams()
    if (selectedProjectId !== 'all') params.set('project_id', String(selectedProjectId))
    if (selectedRunId !== 'all') params.set('run_id', String(selectedRunId))
    if (kind !== 'all') params.set('kind', kind)
    const query = params.toString()
    return query ? `?${query}` : ''
  }, [kind, selectedProjectId, selectedRunId])

  const artifactsQuery = useQuery({
    queryKey: ['artifacts', artifactQueryString],
    queryFn: () => api.listArtifacts(artifactQueryString),
  })

  const artifactContentQuery = useQuery({
    queryKey: ['artifact-content', selectedArtifactId],
    queryFn: () => api.getArtifactContent(selectedArtifactId as number),
    enabled: Boolean(selectedArtifactId),
  })

  usePageHeader({
    title: 'Artifacts',
    subtitle: 'Browse persisted markdown, text, code, and json outputs by project, run, stage, and type.',
  })

  return (
    <div className="grid gap-6 2xl:grid-cols-[0.95fr_1.05fr]">
      <Panel title="Artifact Browser" subtitle="Filter stored outputs from the local artifact index and filesystem.">
        <div className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <select
              value={selectedProjectId}
              onChange={(event) => {
                const value = event.target.value
                setSelectedProjectId(value === 'all' ? 'all' : Number(value))
                setSelectedRunId('all')
              }}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none"
            >
              <option value="all">All projects</option>
              {(projectsQuery.data ?? []).map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <select
              value={selectedRunId}
              onChange={(event) => {
                const value = event.target.value
                setSelectedRunId(value === 'all' ? 'all' : Number(value))
              }}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none"
            >
              <option value="all">All runs</option>
              {(runsQuery.data ?? []).map((run) => (
                <option key={run.id} value={run.id}>
                  {run.title}
                </option>
              ))}
            </select>
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none"
            >
              <option value="all">All kinds</option>
              <option value="report">Report</option>
              <option value="plan">Plan</option>
              <option value="spec">Spec</option>
              <option value="code">Code</option>
              <option value="qa">QA</option>
              <option value="json">JSON</option>
            </select>
          </div>

          {artifactsQuery.data?.length ? (
            <ArtifactList
              artifacts={artifactsQuery.data}
              selectedArtifactId={selectedArtifactId}
              onSelectArtifact={setSelectedArtifactId}
            />
          ) : (
            <EmptyState title="No artifacts found" description="Run the pipeline to populate this browser with generated outputs." />
          )}
        </div>
      </Panel>

      <Panel title="Artifact Viewer" subtitle="Read markdown and text outputs directly inside the app.">
        <ArtifactViewer artifactContent={artifactContentQuery.data} />
      </Panel>
    </div>
  )
}
