import { describe, expect, it } from "vitest"
import type { NormalizedFeature, NormalizedTask } from "./types"
import { aggregateMetricsByRd } from "./aggregate"

function normalTask(overrides: Partial<NormalizedTask> = {}): NormalizedTask {
  return {
    issueNumber: 10,
    featureIssueNumber: 1,
    title: "Login UI",
    url: "https://github.com/org/repo/issues/10",
    state: "closed",
    createdAt: "2026-05-02T00:00:00Z",
    closedAt: "2026-05-05T00:00:00Z",
    labels: ["task", "planned"],
    origin: "planned",
    commitSha: "abc1",
    author: "@alice",
    owner: "@alice",
    sweptOrUnreported: false,
    cycleTimeHours: 72,
    wasBlocked: false,
    ...overrides,
  }
}

function normalFeature(overrides: Partial<NormalizedFeature> = {}): NormalizedFeature {
  return {
    issueNumber: 1,
    title: "Auth flow",
    url: "https://github.com/org/repo/issues/1",
    state: "closed",
    createdAt: "2026-05-01T00:00:00Z",
    closedAt: "2026-05-08T00:00:00Z",
    status: "completed",
    owner: "@alice",
    tasks: [normalTask()],
    leadTimeHours: 168,
    followUpCount: 0,
    blockedCount: 0,
    blockedUnavailable: false,
    sweptTaskCount: 0,
    cleanDeliveryStatus: "clean",
    ...overrides,
  }
}

describe("aggregateMetricsByRd", () => {
  it("aggregates single RD metrics", () => {
    const features = [normalFeature()]
    const metrics = aggregateMetricsByRd(features)
    expect(metrics).toHaveLength(1)
    expect(metrics[0]).toMatchObject({
      rd: "@alice",
      completedFeatureCount: 1,
      featuresOwned: 1,
      sharedFeaturesParticipated: 0,
      tasksOwned: 1,
      averageFeatureLeadTimeHours: 168,
      averageTaskCycleTimeHours: 72,
      followUpRatio: 0,
      averageFollowUpCountPerFeature: 0,
      blockedRate: 0,
      blockedRateUnavailable: false,
      cleanDeliveryRate: 1,
    })
  })

  it("marks shared participation", () => {
    const features = [
      normalFeature({ owner: "shared", tasks: [normalTask({ owner: "@bob", issueNumber: 11 }), normalTask({ owner: "@cathy", issueNumber: 12 })] }),
    ]
    const metrics = aggregateMetricsByRd(features)
    const bob = metrics.find((m) => m.rd === "@bob")
    const cathy = metrics.find((m) => m.rd === "@cathy")
    expect(bob?.sharedFeaturesParticipated).toBe(1)
    expect(bob?.featuresOwned).toBe(0)
    expect(cathy?.sharedFeaturesParticipated).toBe(1)
  })

  it("counts tasks per owner", () => {
    const features = [
      normalFeature({
        tasks: [
          normalTask({ owner: "@bob", issueNumber: 11, cycleTimeHours: 72 }),
          normalTask({ owner: "@alice", issueNumber: 12, cycleTimeHours: 72 }),
          normalTask({ owner: "@alice", issueNumber: 13, cycleTimeHours: 72 }),
        ],
      }),
    ]
    const metrics = aggregateMetricsByRd(features)
    const alice = metrics.find((m) => m.rd === "@alice")
    const bob = metrics.find((m) => m.rd === "@bob")
    expect(alice?.tasksOwned).toBe(2)
    expect(bob?.tasksOwned).toBe(1)
  })

  it("excludes open features from completed count", () => {
    const features = [normalFeature({ state: "open", status: "in_progress" })]
    const metrics = aggregateMetricsByRd(features)
    expect(metrics[0].completedFeatureCount).toBe(0)
  })

  it("excludes tasks without owner from task averages", () => {
    const features = [
      normalFeature({
        tasks: [
          normalTask({ owner: "unknown", cycleTimeHours: 72 }),
          normalTask({ issueNumber: 11, owner: "@alice", cycleTimeHours: 24 }),
        ],
      }),
    ]
    const metrics = aggregateMetricsByRd(features)
    expect(metrics[0].averageTaskCycleTimeHours).toBe(24)
  })

  it("computes blocked rate unavailable correctly", () => {
    const features = [
      normalFeature({ blockedUnavailable: true, cleanDeliveryStatus: "unknown_blocked_history" }),
    ]
    const metrics = aggregateMetricsByRd(features)
    expect(metrics[0].blockedRateUnavailable).toBe(true)
    expect(metrics[0].blockedRate).toBeUndefined()
    expect(metrics[0].cleanDeliveryRate).toBeUndefined()
  })

  it("computes follow-up ratio", () => {
    const features = [
      normalFeature({
        followUpCount: 1,
        tasks: [
          normalTask({ origin: "follow-up", issueNumber: 11, cycleTimeHours: 72 }),
          normalTask({ origin: "planned", issueNumber: 12, cycleTimeHours: 72 }),
        ],
      }),
    ]
    const metrics = aggregateMetricsByRd(features)
    expect(metrics[0].followUpRatio).toBe(0.5)
    expect(metrics[0].averageFollowUpCountPerFeature).toBe(1)
  })

  it("ignores features without lead time in average", () => {
    const features = [
      normalFeature({ leadTimeHours: undefined, status: "in_progress", state: "open" }),
      normalFeature({ issueNumber: 2, leadTimeHours: 72 }),
    ]
    const metrics = aggregateMetricsByRd(features)
    expect(metrics[0].averageFeatureLeadTimeHours).toBe(72)
  })
})
