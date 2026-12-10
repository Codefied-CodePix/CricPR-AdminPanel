import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '../ui/button'
import { cn } from '../../utils/cn'
import { useToast } from '../ui/toast'

interface CopyableIdProps {
  value?: string | null
  /** Optional label shown before the id */
  label?: string
  className?: string
  /** Truncate long UUIDs in the UI (full value is still copied) */
  truncate?: boolean
  stopPropagation?: boolean
}

export function CopyableId({
  value,
  label,
  className,
  truncate = true,
  stopPropagation = true,
}: CopyableIdProps) {
  const { addToast } = useToast()
  const [copied, setCopied] = useState(false)

  if (!value) {
    return <span className={cn('text-muted-foreground', className)}>—</span>
  }

  const display =
    truncate && value.length > 16
      ? `${value.slice(0, 8)}…${value.slice(-4)}`
      : value

  const handleCopy = async (e: React.MouseEvent) => {
    if (stopPropagation) {
      e.stopPropagation()
      e.preventDefault()
    }
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      addToast({
        title: 'Copied',
        description: label ? `${label} copied` : 'ID copied to clipboard',
        variant: 'success',
      })
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      addToast({
        title: 'Copy failed',
        description: 'Could not copy to clipboard',
        variant: 'destructive',
      })
    }
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 max-w-full font-mono text-xs',
        className
      )}
      title={value}
    >
      {label ? (
        <span className="font-sans text-muted-foreground mr-0.5">{label}</span>
      ) : null}
      <span className="truncate">{display}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
        onClick={handleCopy}
        aria-label={label ? `Copy ${label}` : 'Copy ID'}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-green-600" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </Button>
    </span>
  )
}
