import { describe, expect, it } from "vitest"
import type { RawComment, RawCommitAuthor, RawFeature, RawTask } from "./types"
import { normalizeFeature } from "./normalize"

function rawFeature(overrides: Partial<RawFeature> = {}): RawFeature {
  return {
    issueNumber: 1,
    title: "Auth flow",
    url: "https://github.com/org/repo/issues/1",
    state: "closed",
    labels: ["feature"],
    createdAt: "2026-05-01T00:00:00Z",
    closedAt: "2026-05-08T00:00:00Z",
    ...overrides,
  }
}

function rawTask(overrides: Partial<RawTask> = {}): RawTask {
  return {
    issueNumber: 10,
    featureIssueNumber: 1,
    title: "Login UI",
    url: "https://github.com/org/repo/issues/10",
    state: "closed",
    labels: ["task", "planned"],
    createdAt: "2026-05-02T00:00:00Z",
    closedAt: "2026-05-05T00:00:00Z",
    ...overrides,
  }
}

function comment(body: string): RawComment {
  return { id: 1, createdAt: "2026-05-05T00:00:00Z", author: "@alice", body }
}

function commitAuthor(sha: string, login?: string): RawCommitAuthor {
  return { sha, login, name: login ? undefined : "Dev", email: "dev@example.com" }
}

describe("normalizeFeature", () => {
  it("classifies task origin from labels", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ labels: ["task", "planned"] }), rawTask({ issueNumber: 11, labels: ["task", "follow-up"] })],
      {
        10: [comment("**Commit:** abc1")],
        11: [comment("**Commit:** abc2")],
      },
      { abc1: commitAuthor("abc1", "@alice"), abc2: commitAuthor("abc2", "@alice") },
      { 10: [], 11: [] },
      true,
    )
    expect(feature.tasks[0].origin).toBe("planned")
    expect(feature.tasks[1].origin).toBe("follow-up")
    expect(feature.followUpCount).toBe(1)
  })

  it("resolves task owner from commit author", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask()],
      { 10: [comment("**Commit:** abc1")] },
      { abc1: commitAuthor("abc1", "@alice") },
      { 10: [] },
      true,
    )
    expect(feature.tasks[0].owner).toBe("@alice")
    expect(feature.tasks[0].author).toBe("@alice")
  })

  it("marks task unknown owner when commit cannot be resolved", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask()],
      { 10: [comment("**Commit:** missing")] },
      {},
      { 10: [] },
      true,
    )
    expect(feature.tasks[0].owner).toBe("unknown")
  })

  it("marks closed task without report commit as sweptOrUnreported", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ state: "closed", closedAt: "2026-05-05T00:00:00Z" })],
      { 10: [] },
      {},
      { 10: [] },
      true,
    )
    expect(feature.tasks[0].sweptOrUnreported).toBe(true)
  })

  it("does not mark open task as swept", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ state: "open", closedAt: undefined })],
      { 10: [] },
      {},
      { 10: [] },
      true,
    )
    expect(feature.tasks[0].sweptOrUnreported).toBe(false)
  })

  it("computes cycle time for closed tasks", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ createdAt: "2026-05-01T00:00:00Z", closedAt: "2026-05-03T00:00:00Z" })],
      { 10: [comment("**Commit:** abc1")] },
      { abc1: commitAuthor("abc1", "@alice") },
      { 10: [] },
      true,
    )
    expect(feature.tasks[0].cycleTimeHours).toBe(48)
  })

  it("computes feature lead time", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [],
      {},
      {},
      {},
      true,
    )
    expect(feature.leadTimeHours).toBe(168)
  })

  it("detects wasBlocked from timeline", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ issueNumber: 11 })],
      { 11: [] },
      {},
      {
        11: [
          { event: "labeled", createdAt: "2026-05-03T00:00:00Z", label: { name: "blocked" } },
          { event: "unlabeled", createdAt: "2026-05-04T00:00:00Z", label: { name: "blocked" } },
        ],
      },
      true,
    )
    expect(feature.tasks[0].wasBlocked).toBe(true)
    expect(feature.blockedCount).toBe(1)
  })

  it("marks blockedUnavailable when timeline not available", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask()],
      { 10: [] },
      {},
      {},
      false,
    )
    expect(feature.blockedUnavailable).toBe(true)
    expect(feature.cleanDeliveryStatus).toBe("unknown_blocked_history")
  })

  it("computes clean delivery for simple completed feature", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ labels: ["task", "planned"] })],
      { 10: [comment("**Commit:** abc1")] },
      { abc1: commitAuthor("abc1", "@alice") },
      { 10: [] },
      true,
    )
    expect(feature.cleanDeliveryStatus).toBe("clean")
  })

  it("computes not clean when follow-ups exist", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [rawTask({ labels: ["task", "follow-up"] })],
      { 10: [comment("**Commit:** abc1")] },
      { abc1: commitAuthor("abc1", "@alice") },
      { 10: [] },
      true,
    )
    expect(feature.cleanDeliveryStatus).toBe("not_clean")
  })

  it("marks shared owner below 70% threshold", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [
        rawTask({ issueNumber: 10, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 11, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 12, labels: ["task", "planned"] }),
      ],
      {
        10: [comment("**Commit:** a10")],
        11: [comment("**Commit:** a11")],
        12: [comment("**Commit:** a12")],
      },
      {
        a10: commitAuthor("a10", "@alice"),
        a11: commitAuthor("a11", "@alice"),
        a12: commitAuthor("a12", "@bob"),
      },
      { 10: [], 11: [], 12: [] },
      true,
    )
    expect(feature.owner).toBe("shared")
  })

  it("marks owner at 70% threshold", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [
        rawTask({ issueNumber: 10, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 11, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 12, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 13, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 14, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 15, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 16, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 17, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 18, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 19, labels: ["task", "planned"] }),
      ],
      Object.fromEntries(
        [10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n) => [
          n,
          [comment(`**Commit:** a${n}`)],
        ])
      ),
      Object.fromEntries(
        [10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n, i) => [
          `a${n}`,
          commitAuthor(`a${n}`, i < 7 ? "@alice" : "@bob"),
        ])
      ),
      Object.fromEntries([10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((n) => [n, []])),
      true,
    )
    expect(feature.owner).toBe("@alice")
  })

  it("marks shared when threshold not met", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [
        rawTask({ issueNumber: 10, labels: ["task", "planned"] }),
        rawTask({ issueNumber: 11, labels: ["task", "planned"] }),
      ],
      {
        10: [comment("**Commit:** a10")],
        11: [comment("**Commit:** a11")],
      },
      {
        a10: commitAuthor("a10", "@alice"),
        a11: commitAuthor("a11", "@bob"),
      },
      { 10: [], 11: [] },
      true,
    )
    expect(feature.owner).toBe("shared")
  })

  it("excludes unreported tasks from ownership pool", () => {
    const feature = normalizeFeature(
      rawFeature(),
      [
        rawTask({ issueNumber: 10, labels: ["task", "planned"], state: "closed" }),
        rawTask({ issueNumber: 11, labels: ["task", "planned"], state: "closed" }),
      ],
      {
        10: [comment("**Commit:** a10")],
        11: [],
      },
      {
        a10: commitAuthor("a10", "@alice"),
      },
      { 10: [], 11: [] },
      true,
    )
    expect(feature.owner).toBe("@alice")
  })

  it("falls back to feature status from labels", () => {
    const feature = normalizeFeature(
      rawFeature({ labels: ["feature", "blocked"], state: "open" }),
      [],
      {},
      {},
      {},
      true,
    )
    expect(feature.status).toBe("blocked")
  })
})
