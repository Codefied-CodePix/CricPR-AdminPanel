import type { BadgeProps } from '../components/ui/badge'

/**
 * Convert camelCase / snake_case / kebab-case statuses into
 * Title Case with spaces: inProgress → In Progress, not_started → Not Started
 */
export function formatStatusLabel(status?: string | null): string {
  if (!status || !String(status).trim()) return '—'
  const raw = String(status).trim()

  const spaced = raw
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return spaced
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export type StatusBadgeVariant = NonNullable<BadgeProps['variant']>

/**
 * Map domain statuses to Badge color variants.
 */
export function statusVariant(status?: string | null): StatusBadgeVariant {
  const key = String(status || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '')

  switch (key) {
    case 'live':
    case 'inprogress':
    case 'ongoing':
      return 'destructive'
    case 'completed':
    case 'complete':
    case 'sent':
    case 'active':
    case 'success':
    case 'verified':
      return 'success'
    case 'scheduled':
    case 'notstarted':
    case 'upcoming':
    case 'pending':
    case 'postponed':
      return 'warning'
    case 'cancelled':
    case 'canceled':
    case 'failed':
    case 'deleted':
    case 'inactive':
    case 'notsent':
      return 'secondary'
    default:
      return 'outline'
  }
}
