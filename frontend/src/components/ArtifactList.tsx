import { FileCode2, FileJson, FileText } from 'lucide-react'

import { cn, formatDateTime } from '../lib/utils'
import type { Artifact } from '../types'

type ArtifactListProps = {
  artifacts: Artifact[]
  selectedArtifactId?: number | null
  onSelectArtifact?: (artifactId: number) => void
}

function artifactIcon(kind: string) {
  if (kind === 'json') return FileJson
  if (kind === 'code') return FileCode2
  return FileText
}

export function ArtifactList({ artifacts, selectedArtifactId, onSelectArtifact }: ArtifactListProps) {
  return (
    <div className="space-y-2">
      {artifacts.map((artifact) => {
        const Icon = artifactIcon(artifact.kind)
        return (
          <button
            key={artifact.id}
            type="button"
            onClick={() => onSelectArtifact?.(artifact.id)}
            className={cn(
              'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition',
              selectedArtifactId === artifact.id
                ? 'border-cyan-400/25 bg-cyan-400/10'
                : 'border-white/8 bg-white/4 hover:bg-white/6',
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Icon className="size-4 shrink-0 text-cyan-200" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-100">{artifact.title}</p>
                <p className="truncate text-xs uppercase tracking-[0.18em] text-slate-500">{artifact.kind}</p>
              </div>
            </div>
            <span className="shrink-0 text-xs text-slate-500">{formatDateTime(artifact.created_at)}</span>
          </button>
        )
      })}
    </div>
  )
}
