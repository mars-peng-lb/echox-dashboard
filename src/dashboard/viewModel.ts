import type { MetricsSnapshot, NormalizedFeature, NormalizedTask, RdMetrics } from "@/metrics"

export type DashboardState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "ready"; snapshot: MetricsSnapshot }

export function initialDashboardState(): DashboardState {
  return { status: "loading" }
}

export function snapshotToState(snapshot: MetricsSnapshot | null): DashboardState {
  if (!snapshot) return { status: "empty" }
  if (snapshot.features.length === 0 && snapshot.byRd.length === 0) return { status: "empty" }
  return { status: "ready", snapshot }
}

export function formatHours(hours: number | undefined): string {
  if (hours === undefined) return "—"
  if (hours < 24) return `${hours}h`
  const days = Math.round((hours / 24) * 10) / 10
  return `${days}d`
}

export function formatPercent(value: number | undefined, unavailable: boolean): string {
  if (unavailable || value === undefined) return "unavailable"
  return `${Math.round(value * 100)}%`
}

export function formatRatio(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function headlineStats(snapshot: MetricsSnapshot) {
  const totalFeatures = snapshot.features.length
  const completedFeatures = snapshot.features.filter((f) => f.status === "completed").length
  const totalTasks = snapshot.features.reduce((acc, f) => acc + f.tasks.length, 0)
  const completedTasks = snapshot.features.reduce(
    (acc, f) => acc + f.tasks.filter((t) => t.state === "closed").length,
    0
  )
  const rds = snapshot.byRd.length
  return { totalFeatures, completedFeatures, totalTasks, completedTasks, rds }
}

export type RdViewModel = RdMetrics
export type FeatureViewModel = NormalizedFeature
export type TaskViewModel = NormalizedTask

export { type MetricsSnapshot }
