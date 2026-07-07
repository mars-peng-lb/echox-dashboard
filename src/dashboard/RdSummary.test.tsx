import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { RdSummary } from "./RdSummary"
import type { RdMetrics } from "@/metrics"

const metrics: RdMetrics[] = [
  {
    rd: "alice",
    completedFeatureCount: 2,
    featuresOwned: 3,
    sharedFeaturesParticipated: 1,
    tasksOwned: 5,
    averageFeatureLeadTimeHours: 72,
    averageTaskCycleTimeHours: 24,
    followUpRatio: 0.2,
    averageFollowUpCountPerFeature: 0.5,
    blockedRate: 0.1,
    blockedRateUnavailable: false,
    cleanDeliveryRate: 0.9,
  },
]

describe("RdSummary", () => {
  it("renders RD metrics", () => {
    render(<RdSummary rdMetrics={metrics} />)
    expect(screen.getByRole("cell", { name: /@alice/i })).toBeInTheDocument()
    const row = screen.getByRole("cell", { name: /@alice/i }).closest("tr")!
    expect(row.textContent).toContain("2")
    expect(row.textContent).toContain("3d")
    expect(row.textContent).toContain("1d")
    expect(row.textContent).toContain("20%")
    expect(row.textContent).toContain("10%")
    expect(row.textContent).toContain("90%")
  })

  it("shows unavailable when blocked rate is unavailable", () => {
    render(<RdSummary rdMetrics={[{ ...metrics[0], blockedRateUnavailable: true }]} />)
    expect(screen.getAllByText(/unavailable/i).length).toBeGreaterThanOrEqual(1)
  })
})
