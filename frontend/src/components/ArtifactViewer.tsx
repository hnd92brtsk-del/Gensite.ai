import ReactMarkdown from 'react-markdown'

import type { ArtifactContent } from '../types'
import { EmptyState } from './EmptyState'

export function ArtifactViewer({ artifactContent }: { artifactContent?: ArtifactContent | null }) {
  if (!artifactContent) {
    return (
      <EmptyState
        title="Select an artifact"
        description="Choose a markdown, text, or json artifact to inspect its contents inline."
      />
    )
  }

  const isMarkdown = artifactContent.artifact.content_type.includes('markdown')
  const isJson = artifactContent.artifact.content_type.includes('json')
  let renderedContent = artifactContent.content

  if (isJson) {
    try {
      renderedContent = JSON.stringify(JSON.parse(artifactContent.content), null, 2)
    } catch {
      renderedContent = artifactContent.content
    }
  }

  return (
    <div className="rounded-[24px] border border-white/10 bg-slate-950/85 p-5">
      <div className="border-b border-white/8 pb-4">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{artifactContent.artifact.kind}</p>
        <h3 className="mt-2 text-xl font-semibold text-white">{artifactContent.artifact.title}</h3>
      </div>
      <div className="mt-5">
        {isMarkdown ? (
          <div className="markdown-body max-w-none">
            <ReactMarkdown>{artifactContent.content}</ReactMarkdown>
          </div>
        ) : (
          <pre className="overflow-auto whitespace-pre-wrap rounded-3xl border border-white/8 bg-black/30 p-4 text-sm text-slate-200">
            {renderedContent}
          </pre>
        )}
      </div>
    </div>
  )
}
