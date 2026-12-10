import { statusVariant, type StatusBadgeVariant } from './status'

/** @deprecated Prefer statusVariant / StatusBadge — kept for existing imports */
export function tournamentStatusVariant(status: string): StatusBadgeVariant {
  return statusVariant(status)
}
