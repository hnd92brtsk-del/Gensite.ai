import { useEffect } from 'react'

import type { HeaderAction } from '../types'
import { useUiStore } from '../store/ui'

type HeaderOptions = {
  title: string
  subtitle?: string
  status?: string
  actions?: HeaderAction[]
}

const emptyActions: HeaderAction[] = []

export function usePageHeader({ title, subtitle, status, actions = emptyActions }: HeaderOptions) {
  const setHeader = useUiStore((state) => state.setHeader)
  const clearHeader = useUiStore((state) => state.clearHeader)

  useEffect(() => {
    setHeader({ title, subtitle, status, actions })
    return () => clearHeader()
  }, [actions, clearHeader, setHeader, status, subtitle, title])
}
