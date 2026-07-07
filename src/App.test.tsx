import { render, screen, waitFor, act } from "@testing-library/react"
import { describe, expect, it, vi, beforeEach } from "vitest"
import App from "./App"

const snapshot = {
  schemaVersion: 1,
  generatedAt: "2026-01-01T00:00:00Z",
  sourceRepo: "test/repo",
  warnings: [],
  blockedHistoryAvailable: true,
  features: [
    {
      issueNumber: 1,
      title: "Feature one",
      url: "https://example.com/1",
      state: "closed",
      createdAt: "2026-01-01T00:00:00Z",
      status: "completed",
      owner: "alice",
      tasks: [
        {
          issueNumber: 2,
          featureIssueNumber: 1,
          title: "Task one",
          url: "https://example.com/2",
          state: "closed",
          createdAt: "2026-01-01T00:00:00Z",
          labels: [],
          origin: "planned",
          owner: "alice",
          sweptOrUnreported: false,
          wasBlocked: false,
        },
      ],
      leadTimeHours: 48,
      followUpCount: 0,
      blockedCount: 0,
      blockedUnavailable: false,
      sweptTaskCount: 0,
      cleanDeliveryStatus: "clean",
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

describe("App", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("renders dashboard title", async () => {
    window.fetch = vi.fn().mockResolvedValue({ ok: false } as Response)
    await act(async () => {
      render(<App />)
    })
    expect(screen.getByText(/EchoX Dashboard/i)).toBeInTheDocument()
  })

  it("shows empty state when metrics.json is missing", async () => {
    window.fetch = vi.fn().mockResolvedValue({ ok: false } as Response)
    await act(async () => {
      render(<App />)
    })
    await waitFor(() => {
      expect(screen.getByText(/Dashboard data not found/i)).toBeInTheDocument()
    })
  })

  it("renders fixture data when metrics.json is present", async () => {
    window.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => snapshot } as Response)
    await act(async () => {
      render(<App />)
    })
    await waitFor(() => {
      expect(screen.getByRole("cell", { name: /Feature one/i })).toBeInTheDocument()
    })
  })
})
