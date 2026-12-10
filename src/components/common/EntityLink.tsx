import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

export type EntityType = 'match' | 'tournament' | 'player' | 'team'

const PATHS: Record<EntityType, (id: string) => string> = {
  match: (id) => `/matches/${id}`,
  tournament: (id) => `/tournaments/${id}`,
  player: (id) => `/players/${id}`,
  team: (id) => `/teams/${id}`,
}

interface EntityLinkProps {
  type: EntityType
  id?: string | null
  children: React.ReactNode
  className?: string
  /** When nested inside another clickable row */
  stopPropagation?: boolean
  title?: string
}

export function EntityLink({
  type,
  id,
  children,
  className,
  stopPropagation = true,
  title,
}: EntityLinkProps) {
  if (!id || !String(id).trim()) {
    return <span className={className}>{children}</span>
  }

  return (
    <Link
      to={PATHS[type](String(id))}
      title={title}
      className={cn(
        'font-medium text-primary hover:underline underline-offset-2 transition-colors',
        className
      )}
      onClick={(e) => {
        if (stopPropagation) {
          e.stopPropagation()
        }
      }}
    >
      {children}
    </Link>
  )
}
