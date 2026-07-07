import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, type FeatureViewModel } from "./viewModel"

export function FeatureTable({ features }: { features: FeatureViewModel[] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Features</h2>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Feature</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Tasks</TableHead>
                <TableHead>Follow-ups</TableHead>
                <TableHead>Blocked</TableHead>
                <TableHead>Clean</TableHead>
                <TableHead>Lead time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {features.map((feature) => (
                <TableRow key={feature.issueNumber}>
                  <TableCell>
                    <a
                      href={feature.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline"
                    >
                      #{feature.issueNumber} {feature.title}
                    </a>
                    <StatusBadge status={feature.status} />
                  </TableCell>
                  <TableCell>
                    <OwnerBadge owner={feature.owner} />
                  </TableCell>
                  <TableCell>{feature.tasks.length}</TableCell>
                  <TableCell>{feature.followUpCount}</TableCell>
                  <TableCell>
                    {feature.blockedUnavailable ? (
                      <UnavailableBadge />
                    ) : (
                      feature.blockedCount
                    )}
                  </TableCell>
                  <TableCell>
                    <CleanBadge status={feature.cleanDeliveryStatus} />
                  </TableCell>
                  <TableCell>{formatHours(feature.leadTimeHours)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function OwnerBadge({ owner }: { owner: string }) {
  if (owner === "unknown") return <Badge variant="destructive">unknown owner</Badge>
  if (owner === "shared") return <Badge variant="secondary">shared</Badge>
  return <span>@{owner}</span>
}

function StatusBadge({ status }: { status: FeatureViewModel["status"] }) {
  const variants: Record<FeatureViewModel["status"], "default" | "secondary" | "destructive" | "outline"> = {
    completed: "default",
    in_progress: "secondary",
    blocked: "destructive",
    unknown: "outline",
  }
  return (
    <Badge variant={variants[status]} className="ml-2">
      {status}
    </Badge>
  )
}

function UnavailableBadge() {
  return <Badge variant="outline">unavailable</Badge>
}

function CleanBadge({ status }: { status: FeatureViewModel["cleanDeliveryStatus"] }) {
  if (status === "clean") return <Badge variant="default">yes</Badge>
  if (status === "unknown_blocked_history") return <UnavailableBadge />
  return <Badge variant="destructive">no</Badge>
}
