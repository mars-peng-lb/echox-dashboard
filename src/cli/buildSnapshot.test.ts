import { describe, expect, it } from "vitest"
import type { CollectedGitHubData } from "@/github/types"
import { buildSnapshot } from "./buildSnapshot"

function collectedData(overrides: Partial<CollectedGitHubData> = {}): CollectedGitHubData {
  return {
    features: [],
    tasks: [],
    taskComments: {},
    taskTimeline: {},
    blockedHistoryAvailable: true,
    commitAuthors: {},
    warnings: [],
    ...overrides,
  }
}

const feature = {
  number: 1,
  title: "Auth flow",
  url: "https://github.com/org/repo/issues/1",
  body: "",
  state: "closed" as const,
  labels: [{ name: "feature" }],
  assignees: [{ login: "alice" }],
  createdAt: "2026-05-01T00:00:00Z",
  closedAt: "2026-05-08T00:00:00Z",
}

const task = {
  number: 10,
  title: "Login UI",
  url: "https://github.com/org/repo/issues/10",
  body: "",
  state: "closed" as const,
  labels: [{ name: "task" }, { name: "planned" }],
  assignees: [{ login: "alice" }],
  createdAt: "2026-05-02T00:00:00Z",
  closedAt: "2026-05-05T00:00:00Z",
  parentFeatureNumber: 1,
}

const comment = {
  id: 1,
  body: "**Commit:** abc1",
  createdAt: "2026-05-05T10:00:00Z",
  author: { login: "alice" },
}

describe("buildSnapshot", () => {
  it("preserves real issue url, createdAt and closedAt", () => {
    const data = collectedData({
      features: [feature],
      tasks: [task],
      taskComments: { 10: [comment] },
      commitAuthors: { abc1: { login: "alice", name: "Alice Smith", email: "alice@example.com" } },
    })
    const snapshot = buildSnapshot("owner/repo", data, new Date("2026-01-01T00:00:00Z"))

    expect(snapshot.features[0].url).toBe("https://github.com/org/repo/issues/1")
    expect(snapshot.features[0].createdAt).toBe("2026-05-01T00:00:00Z")
    expect(snapshot.features[0].closedAt).toBe("2026-05-08T00:00:00Z")
    expect(snapshot.features[0].tasks[0].url).toBe("https://github.com/org/repo/issues/10")
    expect(snapshot.features[0].tasks[0].createdAt).toBe("2026-05-02T00:00:00Z")
    expect(snapshot.features[0].tasks[0].closedAt).toBe("2026-05-05T00:00:00Z")
  })

  it("includes metadata in snapshot", () => {
    const data = collectedData()
    const snapshot = buildSnapshot("owner/repo", data, new Date("2026-01-01T00:00:00Z"))

    expect(snapshot.schemaVersion).toBe(1)
    expect(snapshot.generatedAt).toBe("2026-01-01T00:00:00.000Z")
    expect(snapshot.sourceRepo).toBe("owner/repo")
    expect(snapshot.blockedHistoryAvailable).toBe(true)
    expect(snapshot.warnings).toEqual([])
  })

  it("normalizes features and aggregates by RD", () => {
    const data = collectedData({
      features: [feature],
      tasks: [task],
      taskComments: { 10: [comment] },
      commitAuthors: { abc1: { login: "alice", name: "Alice Smith", email: "alice@example.com" } },
    })

    const snapshot = buildSnapshot("owner/repo", data, new Date("2026-01-01T00:00:00Z"))

    expect(snapshot.features).toHaveLength(1)
    expect(snapshot.features[0].owner).toBe("alice")
    expect(snapshot.features[0].tasks[0].owner).toBe("alice")
    expect(snapshot.byRd).toHaveLength(1)
    expect(snapshot.byRd[0].rd).toBe("alice")
  })

  it("surfaces blocked history unavailable", () => {
    const data = collectedData({ blockedHistoryAvailable: false, warnings: ["Timeline unavailable"] })
    const snapshot = buildSnapshot("owner/repo", data, new Date("2026-01-01T00:00:00Z"))

    expect(snapshot.blockedHistoryAvailable).toBe(false)
    expect(snapshot.warnings).toContain("Timeline unavailable")
  })

  it("surfaces unresolved owners warning", () => {
    const data = collectedData({
      features: [feature],
      tasks: [{ ...task, labels: [{ name: "task" }] }],
      taskComments: { 10: [] },
    })
    const snapshot = buildSnapshot("owner/repo", data, new Date("2026-01-01T00:00:00Z"))

    expect(snapshot.warnings.some((w) => w.includes("Unresolved owners"))).toBe(true)
  })

  it("surfaces unresolved task owner warning", () => {
    const data = collectedData({
      features: [feature],
      tasks: [{ ...task, labels: [{ name: "task" }] }],
      taskComments: { 10: [] },
    })
    const snapshot = buildSnapshot("owner/repo", data, new Date("2026-01-01T00:00:00Z"))

    expect(snapshot.warnings.some((w) => w.includes("Unresolved owners for tasks"))).toBe(true)
  })
})
