import { useEffect, useState } from 'react'

import type { Settings } from '../types'

type SettingsFormProps = {
  settings: Settings
  onSave: (payload: Settings) => void
  isSaving?: boolean
}

export function SettingsForm({ settings, onSave, isSaving }: SettingsFormProps) {
  const [form, setForm] = useState(settings)

  useEffect(() => {
    setForm(settings)
  }, [settings])

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(form)
      }}
    >
      <label className="grid gap-2 text-sm text-slate-300">
        Artifact root
        <input
          value={form.artifact_root}
          onChange={(event) => setForm((current) => ({ ...current, artifact_root: event.target.value }))}
          className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
        />
      </label>
      <label className="grid gap-2 text-sm text-slate-300">
        Default output folder
        <input
          value={form.default_output_folder}
          onChange={(event) => setForm((current) => ({ ...current, default_output_folder: event.target.value }))}
          className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
        />
      </label>
      <label className="grid gap-2 text-sm text-slate-300">
        Local OpenAI compatible base URL
        <input
          value={form.local_openai_base_url}
          onChange={(event) => setForm((current) => ({ ...current, local_openai_base_url: event.target.value }))}
          className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
        />
      </label>
      <div className="grid gap-4 lg:grid-cols-3">
        <label className="grid gap-2 text-sm text-slate-300">
          OpenAI API key
          <input
            value={form.openai_api_key}
            onChange={(event) => setForm((current) => ({ ...current, openai_api_key: event.target.value }))}
            className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-300">
          Anthropic API key
          <input
            value={form.anthropic_api_key}
            onChange={(event) => setForm((current) => ({ ...current, anthropic_api_key: event.target.value }))}
            className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
          />
        </label>
        <label className="grid gap-2 text-sm text-slate-300">
          Gemini API key
          <input
            value={form.gemini_api_key}
            onChange={(event) => setForm((current) => ({ ...current, gemini_api_key: event.target.value }))}
            className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400/30"
          />
        </label>
      </div>

      <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/4 px-4 py-4 text-sm text-slate-200">
        <input
          type="checkbox"
          checked={form.mock_mode}
          onChange={(event) => setForm((current) => ({ ...current, mock_mode: event.target.checked }))}
          className="size-4 rounded border-white/20 bg-slate-950"
        />
        Enable mock mode for safe, local-first orchestration demos
      </label>

      <button
        type="submit"
        disabled={isSaving}
        className="inline-flex w-fit items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/12 px-5 py-3 text-sm font-medium text-cyan-50 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSaving ? 'Saving...' : 'Save Settings'}
      </button>
    </form>
  )
}
