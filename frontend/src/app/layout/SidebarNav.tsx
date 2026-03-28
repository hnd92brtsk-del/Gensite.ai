import { Blocks, Bot, FolderKanban, LayoutDashboard, ScrollText, Settings2 } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { cn } from '../../lib/utils'

const items = [
  { to: '/', label: 'Projects', icon: FolderKanban },
  { to: '/runs', label: 'Runs', icon: LayoutDashboard },
  { to: '/agents', label: 'Agents', icon: Bot },
  { to: '/artifacts', label: 'Artifacts', icon: Blocks },
  { to: '/settings', label: 'Settings', icon: Settings2 },
  { to: '/artifacts', label: 'Logs', icon: ScrollText },
]

export function SidebarNav() {
  return (
    <aside className="border-r border-white/8 bg-slate-950/65 px-4 py-5 backdrop-blur xl:px-5">
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-4 py-4">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-200">
          <Blocks className="size-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">AI Orchestrator</p>
          <h1 className="text-lg font-semibold text-white">Control Room</h1>
        </div>
      </div>

      <nav className="space-y-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={`${to}-${label}`}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                isActive
                  ? 'bg-cyan-400/12 text-cyan-100 shadow-[inset_0_0_0_1px_rgba(103,232,249,0.16)]'
                  : 'text-slate-300 hover:bg-white/6 hover:text-white',
              )
            }
          >
            <Icon className="size-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
