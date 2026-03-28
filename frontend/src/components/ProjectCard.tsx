import { ArrowRight, FolderGit2 } from 'lucide-react'
import { Link } from 'react-router-dom'

import type { Project } from '../types'

type ProjectCardProps = {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="rounded-[28px] border border-white/10 bg-white/4 p-5 shadow-[0_18px_50px_rgba(2,6,23,0.35)]">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/8 px-3 py-1 text-xs uppercase tracking-[0.22em] text-cyan-100">
            <FolderGit2 className="size-3.5" />
            Project
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">{project.name}</h3>
            <p className="mt-2 text-sm text-slate-400">{project.description || 'No description yet.'}</p>
          </div>
        </div>

        <Link
          to={`/projects/${project.id}`}
          className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/10"
        >
          Open
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <dl className="mt-5 grid gap-3 text-sm text-slate-400">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/6 bg-slate-950/60 px-4 py-3">
          <dt>Pipeline</dt>
          <dd className="font-medium text-slate-200">{project.default_pipeline_template}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/6 bg-slate-950/60 px-4 py-3">
          <dt>Output Root</dt>
          <dd className="max-w-[60%] truncate font-medium text-slate-200">{project.output_root || 'Uses app default'}</dd>
        </div>
      </dl>
    </article>
  )
}
