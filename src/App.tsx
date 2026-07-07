import { useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { loadMetrics } from "@/dashboard/loadMetrics"
import { EmptyState } from "@/dashboard/EmptyState"
import { Warnings } from "@/dashboard/Warnings"
import { RdSummary } from "@/dashboard/RdSummary"
import { FeatureTable } from "@/dashboard/FeatureTable"
import { TaskTable } from "@/dashboard/TaskTable"
import { headlineStats, initialDashboardState, snapshotToState } from "@/dashboard/viewModel"
import type { DashboardState } from "@/dashboard/viewModel"

function App() {
  const [state, setState] = useState<DashboardState>(initialDashboardState())

  useEffect(() => {
    let cancelled = false
    loadMetrics()
      .then((snapshot) => {
        if (!cancelled) setState(snapshotToState(snapshot))
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", message: "Failed to load metrics.json" })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="container mx-auto space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">EchoX Dashboard</h1>
        <p className="text-muted-foreground">Per-RD delivery metrics overview.</p>
      </div>

      {state.status === "loading" && <p>Loading metrics…</p>}

      {state.status === "error" && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      {state.status === "empty" && <EmptyState />}

      {state.status === "ready" && (
        <>
          <Warnings warnings={state.snapshot.warnings} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard title="Features" value={headlineStats(state.snapshot).totalFeatures} />
            <MetricCard
              title="Completed features"
              value={headlineStats(state.snapshot).completedFeatures}
            />
            <MetricCard title="Tasks" value={headlineStats(state.snapshot).totalTasks} />
            <MetricCard title="RDs" value={headlineStats(state.snapshot).rds} />
          </div>

          <RdSummary rdMetrics={state.snapshot.byRd} />
          <FeatureTable features={state.snapshot.features} />
          <TaskTable
            tasks={state.snapshot.features.flatMap((feature) =>
              feature.tasks.map((task) => ({ ...task, featureIssueNumber: feature.issueNumber }))
            )}
          />
        </>
      )}
    </div>
  )
}

function MetricCard({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
      <CardContent />
    </Card>
  )
}

export default App
