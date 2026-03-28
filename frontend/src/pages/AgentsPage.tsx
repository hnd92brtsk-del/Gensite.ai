import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

import { usePageHeader } from '../app/use-page-header'
import { AgentTable } from '../components/AgentTable'
import { EmptyState } from '../components/EmptyState'
import { Panel } from '../components/Panel'
import { api } from '../lib/api'
import type { Agent } from '../types'

export function AgentsPage() {
  const queryClient = useQueryClient()
  const agentsQuery = useQuery({ queryKey: ['agents'], queryFn: api.listAgents })
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null)
  const [draftAgent, setDraftAgent] = useState<Agent | null>(null)

  usePageHeader({
    title: 'Agents',
    subtitle: 'Configure the role, provider, model, approval behavior, and prompt template for each stage agent.',
  })

  const selectedAgent = useMemo(() => {
    if (!agentsQuery.data?.length) {
      return null
    }

    if (selectedAgentId) {
      return agentsQuery.data.find((agent) => agent.id === selectedAgentId) ?? agentsQuery.data[0]
    }

    return agentsQuery.data[0]
  }, [agentsQuery.data, selectedAgentId])

  const form = draftAgent && selectedAgent && draftAgent.id === selectedAgent.id ? draftAgent : selectedAgent

  const updateDraft = (updates: Partial<Agent>) => {
    if (!form) {
      return
    }
    setDraftAgent({ ...form, ...updates })
  }

  const updateAgent = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Agent> }) => api.updateAgent(id, payload),
    onSuccess: () => {
      setDraftAgent(null)
      queryClient.invalidateQueries({ queryKey: ['agents'] })
      queryClient.invalidateQueries({ queryKey: ['runs'] })
    },
  })

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Configured Agents" subtitle="Each pipeline stage maps to an agent with an explicit provider and prompt contract.">
        {agentsQuery.data?.length ? (
          <AgentTable
            agents={agentsQuery.data}
            selectedAgentId={selectedAgent?.id}
            onSelectAgent={(agent) => {
              setSelectedAgentId(agent.id)
              setDraftAgent(agent)
            }}
          />
        ) : (
          <EmptyState title="No agents configured" description="Seed data normally provisions the default orchestration agents on first run." />
        )}
      </Panel>

      <Panel title="Agent Editor" subtitle="Adjust provider, model, approval gating, and prompt text for the selected agent.">
        {form ? (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              updateAgent.mutate({ id: form.id, payload: form })
            }}
          >
            <input
              value={form.name}
              onChange={(event) => updateDraft({ name: event.target.value })}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <input
              value={form.role}
              onChange={(event) => updateDraft({ role: event.target.value })}
              className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                value={form.provider_name}
                onChange={(event) => updateDraft({ provider_name: event.target.value })}
                className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
              />
              <input
                value={form.model_name}
                onChange={(event) => updateDraft({ model_name: event.target.value })}
                className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
              />
            </div>
            <textarea
              rows={12}
              value={form.system_prompt}
              onChange={(event) => updateDraft({ system_prompt: event.target.value })}
              className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
            />
            <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/4 px-4 py-4 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={form.requires_approval}
                onChange={(event) => updateDraft({ requires_approval: event.target.checked })}
              />
              Requires manual approval before the pipeline can continue
            </label>
            <button
              type="submit"
              disabled={updateAgent.isPending}
              className="inline-flex w-fit items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/12 px-5 py-3 text-sm font-medium text-cyan-50 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updateAgent.isPending ? 'Saving...' : 'Save Agent'}
            </button>
          </form>
        ) : (
          <EmptyState title="Select an agent" description="Pick an agent from the table to review and edit its prompt template." />
        )}
      </Panel>
    </div>
  )
}
