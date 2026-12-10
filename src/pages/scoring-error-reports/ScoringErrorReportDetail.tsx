import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Mail,
  MapPin,
  Trophy,
  User,
} from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { CopyableId } from '../../components/common/CopyableId'
import { EntityLink } from '../../components/common/EntityLink'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { useToast } from '../../components/ui/toast'
import { useScoringErrorReport } from '../../hooks/useScoringErrorReports'

function DetailRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1 py-2 border-b border-borderShadcn/40 last:border-0">
      <span className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <div className="text-sm font-medium break-all">{value ?? '—'}</div>
    </div>
  )
}

function PersonWithId({
  name,
  id,
}: {
  name?: string | null
  id?: string | null
}) {
  if (!name && !id) return <span>—</span>
  return (
    <div className="flex flex-col gap-1">
      <span>{name || '—'}</span>
      {id ? <CopyableId value={id} truncate={false} /> : null}
    </div>
  )
}

export function ScoringErrorReportDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const { report, isLoading, isError, error } = useScoringErrorReport(id)
  const [payloadCopied, setPayloadCopied] = useState(false)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scoring Error Report" description="Loading details..." />
        <div className="h-48 flex items-center justify-center text-muted-foreground">
          Loading report...
        </div>
      </div>
    )
  }

  if (isError || !report) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scoring Error Report" description="Report details" />
        <Card>
          <CardContent className="py-10 flex flex-col items-center gap-3 text-destructive">
            <AlertTriangle className="h-6 w-6" />
            <p>
              {error instanceof Error
                ? error.message
                : 'Scoring error report not found'}
            </p>
            <Button variant="outline" onClick={() => navigate('/scoring-error-reports')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to reports
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const errorJson = (() => {
    try {
      return JSON.stringify(report.errorData ?? null, null, 2)
    } catch {
      return String(report.errorData)
    }
  })()

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(errorJson)
      setPayloadCopied(true)
      addToast({
        title: 'Copied',
        description: 'Error payload copied to clipboard',
        variant: 'success',
      })
      window.setTimeout(() => setPayloadCopied(false), 1500)
    } catch {
      addToast({
        title: 'Copy failed',
        description: 'Could not copy error payload',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-2 min-w-0">
          <PageHeader title="Scoring Error Report" description="Report details" />
          <CopyableId value={report.id} label="Report ID" truncate={false} />
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/scoring-error-reports')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calendar className="h-4 w-4" />
              Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DetailRow
              label="Created"
              value={format(new Date(report.createdAt), 'PPpp')}
            />
            <DetailRow
              label="Report ID"
              value={<CopyableId value={report.id} truncate={false} />}
            />
            <DetailRow
              label="Match ID"
              value={<CopyableId value={report.matchId} truncate={false} />}
            />
            <DetailRow label="Client IP" value={report.clientIp || '—'} />
            <DetailRow label="User Agent" value={report.userAgent || '—'} />
            <DetailRow
              label="Email status"
              value={
                <StatusBadge
                  status={report.emailSent ? 'sent' : 'notSent'}
                  label={report.emailSent ? 'Sent' : 'Not Sent'}
                />
              }
            />
            {report.emailSentAt && (
              <DetailRow
                label="Email sent at"
                value={format(new Date(report.emailSentAt), 'PPpp')}
              />
            )}
            {report.emailError && (
              <DetailRow label="Email error" value={report.emailError} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4" />
              People
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DetailRow
              label="Reporter"
              value={
                <PersonWithId
                  name={report.reportedBy?.name}
                  id={report.reportedBy?.id || report.reportedByUserId}
                />
              }
            />
            <DetailRow
              label="Reporter email"
              value={report.reportedBy?.email || '—'}
            />
            <DetailRow
              label="Reporter phone"
              value={report.reportedBy?.phone || '—'}
            />
            <DetailRow
              label="Match scorer"
              value={
                <PersonWithId
                  name={report.match?.scorer?.name}
                  id={report.match?.scorer?.id}
                />
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy className="h-4 w-4" />
              Match & Tournament
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DetailRow
              label="Match title"
              value={
                <EntityLink type="match" id={report.matchId}>
                  {report.match?.title || '—'}
                </EntityLink>
              }
            />
            <DetailRow
              label="Teams"
              value={
                report.match?.teamA || report.match?.teamB ? (
                  <span className="inline-flex flex-wrap items-center gap-1">
                    <EntityLink
                      type="team"
                      id={report.match?.teamA?.teamId}
                    >
                      {report.match?.teamA?.name || 'Team A'}
                    </EntityLink>
                    <span className="text-muted-foreground">vs</span>
                    <EntityLink
                      type="team"
                      id={report.match?.teamB?.teamId}
                    >
                      {report.match?.teamB?.name || 'Team B'}
                    </EntityLink>
                  </span>
                ) : (
                  report.match?.teamsLabel || '—'
                )
              }
            />
            <DetailRow
              label="Status"
              value={
                report.match?.status ? (
                  <StatusBadge status={report.match.status} />
                ) : (
                  '—'
                )
              }
            />
            <DetailRow
              label="Venue"
              value={
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  {report.match?.venue || '—'}
                </span>
              }
            />
            <DetailRow
              label="Tournament"
              value={
                <EntityLink type="tournament" id={report.tournament?.id}>
                  {report.tournament?.name || '—'}
                </EntityLink>
              }
            />
            <DetailRow
              label="Organizer"
              value={
                <PersonWithId
                  name={report.tournament?.organizer?.name}
                  id={report.tournament?.organizer?.id}
                />
              }
            />
            {report.tournament?.id ? (
              <DetailRow
                label="Tournament ID"
                value={
                  <CopyableId value={report.tournament.id} truncate={false} />
                }
              />
            ) : null}
            {report.matchId && (
              <div className="pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/matches/${report.matchId}`)}
                >
                  Open match
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-4 w-4" />
            Error payload (`errorData`)
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyPayload}
          >
            {payloadCopied ? (
              <Check className="h-4 w-4 mr-2 text-green-600" />
            ) : (
              <Copy className="h-4 w-4 mr-2" />
            )}
            {payloadCopied ? 'Copied' : 'Copy payload'}
          </Button>
        </CardHeader>
        <CardContent>
          <pre className="max-h-[480px] overflow-auto rounded-lg bg-muted/50 border border-borderShadcn/50 p-4 text-xs leading-relaxed">
            {errorJson}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
