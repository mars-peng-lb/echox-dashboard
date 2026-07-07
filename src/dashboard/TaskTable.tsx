import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, type TaskViewModel } from "./viewModel"

export function TaskTable({ tasks }: { tasks: TaskViewModel[] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Tasks</h2>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Origin / labels</TableHead>
                <TableHead>State</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Closed</TableHead>
                <TableHead>Commit</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Cycle time</TableHead>
                <TableHead>Flags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.issueNumber}>
                  <TableCell>
                    <a
                      href={task.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline"
                    >
                      #{task.issueNumber} {task.title}
                    </a>
                  </TableCell>
                  <TableCell>
                    <span className="capitalize">{task.origin}</span>
                    {task.labels.length > 0 && (
                      <span className="ml-2 text-muted-foreground">({task.labels.join(", ")})</span>
                    )}
                  </TableCell>
                  <TableCell className="capitalize">{task.state}</TableCell>
                  <TableCell>{formatDate(task.createdAt)}</TableCell>
                  <TableCell>{task.closedAt ? formatDate(task.closedAt) : "—"}</TableCell>
                  <TableCell>{task.commitSha ? shortSha(task.commitSha) : "—"}</TableCell>
                  <TableCell>{task.author ? `@${task.author}` : "—"}</TableCell>
                  <TableCell>{task.owner === "unknown" ? <Badge variant="destructive">unknown</Badge> : `@${task.owner}`}</TableCell>
                  <TableCell>{formatHours(task.cycleTimeHours)}</TableCell>
                  <TableCell>
                    <Flags task={task} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function Flags({ task }: { task: TaskViewModel }) {
  return (
    <>
      {task.sweptOrUnreported && (
        <Badge variant="destructive" className="mr-1">
          swept/unreported
        </Badge>
      )}
      {task.wasBlocked && (
        <Badge variant="outline" className="mr-1">
          blocked
        </Badge>
      )}
      {task.origin === "follow-up" && (
        <Badge variant="secondary" className="mr-1">
          follow-up
        </Badge>
      )}
    </>
  )
}

function shortSha(sha: string): string {
  return sha.length > 7 ? sha.slice(0, 7) : sha
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString()
}
