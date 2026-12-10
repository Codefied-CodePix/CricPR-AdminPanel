import { Badge } from '../ui/badge'
import { formatStatusLabel, statusVariant } from '../../utils/status'

interface StatusBadgeProps {
  status?: string | null
  className?: string
  /** Override displayed label (still uses status for color mapping) */
  label?: string
}

export function StatusBadge({ status, className, label }: StatusBadgeProps) {
  if (!status && !label) {
    return (
      <Badge variant="secondary" className={className}>
        —
      </Badge>
    )
  }

  return (
    <Badge variant={statusVariant(status)} className={className}>
      {label || formatStatusLabel(status)}
    </Badge>
  )
}
