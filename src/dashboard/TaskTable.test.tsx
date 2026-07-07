import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { TaskTable } from "./TaskTable"
import type { NormalizedTask } from "@/metrics"

const task: NormalizedTask = {
  issueNumber: 2,
  featureIssueNumber: 1,
  title: "Task one",
  url: "https://example.com/2",
  state: "closed",
  createdAt: "2026-01-01T00:00:00Z",
  closedAt: "2026-01-02T00:00:00Z",
  labels: ["planned"],
  origin: "planned",
  commitSha: "abcdef1234567890",
  author: "alice",
  owner: "alice",
  sweptOrUnreported: false,
  wasBlocked: false,
  cycleTimeHours: 24,
}

describe("TaskTable", () => {
  it("renders task row with metadata", () => {
    render(<TaskTable tasks={[task]} />)
    expect(screen.getByRole("cell", { name: /Task one/i })).toBeInTheDocument()
    const row = screen.getByRole("cell", { name: /Task one/i }).closest("tr")!
    expect(row.textContent).toContain("abcdef1")
    expect(row.textContent).toContain("@alice")
    expect(row.textContent).toContain("1d")
  })

  it("shows swept/unreported badge", () => {
    render(<TaskTable tasks={[{ ...task, sweptOrUnreported: true }]} />)
    expect(screen.getByText("swept/unreported")).toBeInTheDocument()
  })

  it("shows follow-up badge", () => {
    render(<TaskTable tasks={[{ ...task, origin: "follow-up" }]} />)
    expect(screen.getAllByText(/follow-up/i).length).toBeGreaterThanOrEqual(1)
  })
})
