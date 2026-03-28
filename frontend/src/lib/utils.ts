import { clsx } from 'clsx'

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values)
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return 'Not started'
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function truncate(value: string, length = 120) {
  if (value.length <= length) {
    return value
  }
  return `${value.slice(0, length)}...`
}
