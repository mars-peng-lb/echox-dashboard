import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { FeatureTable } from "./FeatureTable"
import type { NormalizedFeature } from "@/metrics"

const feature: NormalizedFeature = {
  issueNumber: 1,
  title: "Feature one",
  url: "https://example.com/1",
  state: "closed",
  createdAt: "2026-01-01T00:00:00Z",
  closedAt: "2026-01-03T00:00:00Z",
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
  followUpCount: 1,
  blockedCount: 0,
  blockedUnavailable: true,
  sweptTaskCount: 0,
  cleanDeliveryStatus: "unknown_blocked_history",
}

describe("FeatureTable", () => {
  it("renders feature rows with correct metrics", () => {
    render(<FeatureTable features={[feature]} />)
    expect(screen.getByText(/Feature one/i)).toBeInTheDocument()
    expect(screen.getByText("@alice")).toBeInTheDocument()
    expect(screen.getByRole("cell", { name: /Feature one/i })).toBeInTheDocument()
    expect(screen.getByText("2d")).toBeInTheDocument()
  })

  it("shows shared badge for shared owner", () => {
    render(<FeatureTable features={[{ ...feature, owner: "shared" }]} />)
    expect(screen.getByText("shared")).toBeInTheDocument()
  })

  it("shows unknown owner badge for unknown", () => {
    render(<FeatureTable features={[{ ...feature, owner: "unknown" }]} />)
    expect(screen.getByText("unknown owner")).toBeInTheDocument()
  })
})
