import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function App() {
  return (
    <div className="min-h-svh bg-background p-8 text-foreground">
      <div className="mx-auto max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>EchoX Dashboard</CardTitle>
            <CardDescription>Per-RD delivery metrics overview.</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertTitle>Heads up</AlertTitle>
              <AlertDescription>
                Data is loaded from public/metrics.json after running the
                generator script.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sample status table</CardTitle>
            <CardDescription>
              shadcn/ui Card + Table + Badge scaffold.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Feature</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Auth flow</TableCell>
                  <TableCell>@alice</TableCell>
                  <TableCell>
                    <Badge>Done</Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Onboarding</TableCell>
                  <TableCell>@bob</TableCell>
                  <TableCell>
                    <Badge variant="secondary">In Progress</Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Payments</TableCell>
                  <TableCell>Unknown</TableCell>
                  <TableCell>
                    <Badge variant="destructive">Blocked</Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App
