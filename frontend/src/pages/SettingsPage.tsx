import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { usePageHeader } from '../app/use-page-header'
import { EmptyState } from '../components/EmptyState'
import { Panel } from '../components/Panel'
import { SettingsForm } from '../components/SettingsForm'
import { api } from '../lib/api'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const settingsQuery = useQuery({ queryKey: ['settings'], queryFn: api.getSettings })
  const updateSettings = useMutation({
    mutationFn: api.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] })
    },
  })

  usePageHeader({
    title: 'Settings',
    subtitle: 'Provider connectivity, mock mode, base URLs, and file output paths for the local-first MVP.',
  })

  return (
    <Panel title="Application Settings" subtitle="The mock-first setup works out of the box and can be upgraded provider by provider.">
      {settingsQuery.data ? (
        <SettingsForm
          settings={settingsQuery.data}
          onSave={(payload) => updateSettings.mutate(payload)}
          isSaving={updateSettings.isPending}
        />
      ) : (
        <EmptyState title="Loading settings" description="The backend initializes settings automatically on first boot." />
      )}
    </Panel>
  )
}
