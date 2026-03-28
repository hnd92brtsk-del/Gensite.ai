import { Outlet } from 'react-router-dom'

import { SidebarNav } from './SidebarNav'
import { TopBar } from './TopBar'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(88,166,255,0.14),_transparent_30%),linear-gradient(180deg,_#0f172a_0%,_#020617_100%)] text-slate-100">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[260px_1fr]">
        <SidebarNav />
        <div className="flex min-h-screen flex-col">
          <TopBar />
          <main className="flex-1 p-4 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
