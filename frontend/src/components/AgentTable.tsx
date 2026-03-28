import { cn } from '../lib/utils'
import type { Agent } from '../types'
import { StatusBadge } from './StatusBadge'

type AgentTableProps = {
  agents: Agent[]
  selectedAgentId?: number | null
  onSelectAgent: (agent: Agent) => void
}

export function AgentTable({ agents, selectedAgentId, onSelectAgent }: AgentTableProps) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/85">
      <table className="min-w-full divide-y divide-white/8 text-left text-sm">
        <thead className="bg-white/4 text-xs uppercase tracking-[0.2em] text-slate-500">
          <tr>
            <th className="px-5 py-4">Name</th>
            <th className="px-5 py-4">Role</th>
            <th className="px-5 py-4">Provider</th>
            <th className="px-5 py-4">Approval</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/6">
          {agents.map((agent) => (
            <tr
              key={agent.id}
              onClick={() => onSelectAgent(agent)}
              className={cn(
                'cursor-pointer transition hover:bg-white/5',
                selectedAgentId === agent.id && 'bg-cyan-400/10',
              )}
            >
              <td className="px-5 py-4">
                <div>
                  <p className="font-medium text-slate-100">{agent.name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">{agent.key}</p>
                </div>
              </td>
              <td className="px-5 py-4 text-slate-300">{agent.role}</td>
              <td className="px-5 py-4 text-slate-300">
                {agent.provider_name} / {agent.model_name}
              </td>
              <td className="px-5 py-4">
                <StatusBadge status={agent.requires_approval ? 'waiting_for_approval' : 'completed'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
