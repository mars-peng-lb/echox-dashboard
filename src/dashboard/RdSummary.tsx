import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, formatPercent, formatRatio, type RdViewModel } from "./viewModel"

export function RdSummary({ rdMetrics }: { rdMetrics: RdViewModel[] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Per-RD summary</h2>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>RD</TableHead>
                <TableHead>Completed features</TableHead>
                <TableHead>Avg lead time</TableHead>
                <TableHead>Avg cycle time</TableHead>
                <TableHead>Follow-up ratio</TableHead>
                <TableHead>Avg follow-ups / feature</TableHead>
                <TableHead>Blocked rate</TableHead>
                <TableHead>Clean delivery rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rdMetrics.map((rd) => (
                <TableRow key={rd.rd}>
                  <TableCell className="font-medium">@{rd.rd}</TableCell>
                  <TableCell>{rd.completedFeatureCount}</TableCell>
                  <TableCell>{formatHours(rd.averageFeatureLeadTimeHours)}</TableCell>
                  <TableCell>{formatHours(rd.averageTaskCycleTimeHours)}</TableCell>
                  <TableCell>{formatRatio(rd.followUpRatio)}</TableCell>
                  <TableCell>{rd.averageFollowUpCountPerFeature}</TableCell>
                  <TableCell>{formatPercent(rd.blockedRate, rd.blockedRateUnavailable)}</TableCell>
                  <TableCell>{formatPercent(rd.cleanDeliveryRate, rd.blockedRateUnavailable)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
