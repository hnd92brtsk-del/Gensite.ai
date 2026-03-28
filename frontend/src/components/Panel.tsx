import type { ReactNode } from 'react'

type PanelProps = {
  title: string
  subtitle?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export function Panel({ title, subtitle, actions, children, className }: PanelProps) {
  return (
    <section className={`rounded-[28px] border border-white/10 bg-slate-950/70 shadow-[0_22px_60px_rgba(2,6,23,0.45)] ${className ?? ''}`}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-white/8 px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">{title}</h3>
          {subtitle ? <p className="mt-2 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        {actions}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}
