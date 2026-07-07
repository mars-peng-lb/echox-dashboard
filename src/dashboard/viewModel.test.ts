import { describe, expect, it } from "vitest"
import { formatHours, formatPercent, formatRatio, headlineStats, initialDashboardState, snapshotToState } from "./viewModel"

const snapshot = {
  schemaVersion: 1,
  generatedAt: "2026-01-01T00:00:00Z",
  sourceRepo: "test/repo",
  warnings: ["warning one"],
  blockedHistoryAvailable: true,
  features: [
    {
      issueNumber: 1,
      title: "Feature one",
      url: "https://example.com/1",
      state: "closed" as const,
      createdAt: "2026-01-01T00:00:00Z",
      closedAt: "2026-01-03T00:00:00Z",
      status: "completed" as const,
      owner: "alice",
      tasks: [
        {
          issueNumber: 2,
          featureIssueNumber: 1,
          title: "Task one",
          url: "https://example.com/2",
          state: "closed" as const,
          createdAt: "2026-01-01T00:00:00Z",
          closedAt: "2026-01-02T00:00:00Z",
          labels: ["planned"],
          origin: "planned" as const,
          owner: "alice",
          sweptOrUnreported: false,
          wasBlocked: false,
          cycleTimeHours: 24,
        },
      ],
      leadTimeHours: 48,
      followUpCount: 0,
      blockedCount: 0,
      blockedUnavailable: false,
      sweptTaskCount: 0,
      cleanDeliveryStatus: "clean" as const,
    },
  ],
  byRd: [
    {
      rd: "alice",
      completedFeatureCount: 1,
      featuresOwned: 1,
      sharedFeaturesParticipated: 0,
      tasksOwned: 1,
      averageFeatureLeadTimeHours: 48,
      averageTaskCycleTimeHours: 24,
      followUpRatio: 0,
      averageFollowUpCountPerFeature: 0,
      blockedRate: 0,
      blockedRateUnavailable: false,
      cleanDeliveryRate: 1,
    },
  ],
}

describe("viewModel", () => {
  it("returns loading state initially", () => {
    expect(initialDashboardState()).toEqual({ status: "loading" })
  })

  it("snapshotToState returns empty for null", () => {
    expect(snapshotToState(null)).toEqual({ status: "empty" })
  })

  it("snapshotToState returns empty for empty snapshot", () => {
    expect(snapshotToState({ ...snapshot, features: [], byRd: [] })).toEqual({ status: "empty" })
  })

  it("snapshotToState returns ready for populated snapshot", () => {
    expect(snapshotToState(snapshot)).toEqual({ status: "ready", snapshot })
  })

  it("formatHours renders hours under 24", () => {
    expect(formatHours(12)).toBe("12h")
  })

  it("formatHours renders days for values over 24", () => {
    expect(formatHours(48)).toBe("2d")
  })

  it("formatHours renders em-dash when undefined", () => {
    expect(formatHours(undefined)).toBe("—")
  })

  it("formatPercent renders percent", () => {
    expect(formatPercent(0.25, false)).toBe("25%")
  })

  it("formatPercent returns unavailable when marked unavailable", () => {
    expect(formatPercent(0.25, true)).toBe("unavailable")
  })

  it("formatRatio renders ratio as percent", () => {
    expect(formatRatio(0.33)).toBe("33%")
  })

  it("headlineStats aggregates snapshot totals", () => {
    expect(headlineStats(snapshot)).toEqual({
      totalFeatures: 1,
      completedFeatures: 1,
      totalTasks: 1,
      completedTasks: 1,
      rds: 1,
    })
  })
})
