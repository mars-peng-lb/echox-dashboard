import type { MetricsSnapshot } from "@/metrics"

export async function loadMetrics(path = "/metrics.json"): Promise<MetricsSnapshot | null> {
  try {
    const response = await fetch(path)
    if (!response.ok) return null
    const data: unknown = await response.json()
    if (!isMetricsSnapshot(data)) return null
    return data
  } catch {
    return null
  }
}

function isMetricsSnapshot(data: unknown): data is MetricsSnapshot {
  if (!data || typeof data !== "object") return false
  const candidate = data as Record<string, unknown>
  return (
    typeof candidate.schemaVersion === "number" &&
    typeof candidate.generatedAt === "string" &&
    typeof candidate.sourceRepo === "string" &&
    Array.isArray(candidate.warnings) &&
    typeof candidate.blockedHistoryAvailable === "boolean" &&
    Array.isArray(candidate.features) &&
    Array.isArray(candidate.byRd)
  )
}
