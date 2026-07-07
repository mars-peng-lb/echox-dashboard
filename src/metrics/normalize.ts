import { hoursBetween } from "./durations"
import { findTaskCommitSha } from "./reportParser"
import type {
  NormalizedFeature,
  NormalizedTask,
  RawComment,
  RawCommitAuthor,
  RawFeature,
  RawTask,
  RawTimelineEvent,
  TaskOrigin,
} from "./types"

const OWNER_THRESHOLD = 0.7

export function classifyTaskOrigin(labels: string[]): TaskOrigin {
  if (labels.includes("follow-up")) return "follow-up"
  if (labels.includes("planned")) return "planned"
  return "unknown"
}

function resolveAuthor(sha: string, authors: Record<string, RawCommitAuthor>): string | undefined {
  const author = authors[sha]
  if (!author) return undefined
  return author.login || author.name || undefined
}

function resolveTaskOwner(
  _task: RawTask,
  comments: RawComment[],
  authors: Record<string, RawCommitAuthor>
): string {
  const sha = findTaskCommitSha(comments)
  if (!sha) return "unknown"
  const author = resolveAuthor(sha, authors)
  if (!author) return "unknown"
  return author
}

function detectWasBlocked(events: RawTimelineEvent[]): boolean {
  return events.some(
    (event) => event.event === "labeled" && event.label?.name === "blocked"
  )
}

export function normalizeTask(
  task: RawTask,
  comments: RawComment[],
  authors: Record<string, RawCommitAuthor>,
  timeline: RawTimelineEvent[],
  blockedHistoryAvailable: boolean
): NormalizedTask {
  const origin = classifyTaskOrigin(task.labels)
  const commitSha = findTaskCommitSha(comments)
  const author = commitSha ? resolveAuthor(commitSha, authors) : undefined
  const owner = (author && commitSha && commitSha !== "none") ? author : resolveTaskOwner(task, comments, authors)
  const sweptOrUnreported = task.state === "closed" && !commitSha
  const cycleTimeHours = hoursBetween(task.createdAt, task.closedAt)
  const wasBlocked = blockedHistoryAvailable && detectWasBlocked(timeline)

  return {
    issueNumber: task.issueNumber,
    featureIssueNumber: task.featureIssueNumber,
    title: task.title,
    url: task.url,
    state: task.state,
    createdAt: task.createdAt,
    closedAt: task.closedAt,
    labels: task.labels,
    origin,
    commitSha,
    author,
    owner,
    sweptOrUnreported,
    cycleTimeHours,
    wasBlocked,
  }
}

function inferFeatureStatus(feature: RawFeature): NormalizedFeature["status"] {
  if (feature.labels.includes("blocked")) return "blocked"
  if (feature.state === "closed") return "completed"
  if (feature.labels.includes("in-progress")) return "in_progress"
  return "unknown"
}

export function inferFeatureOwner(tasks: NormalizedTask[]): string {
  const ownerCounts: Record<string, number> = {}
  const ownedTasks = tasks.filter((task) => task.owner !== "unknown" && !task.sweptOrUnreported)
  if (ownedTasks.length === 0) return "unknown"
  for (const task of ownedTasks) {
    ownerCounts[task.owner] = (ownerCounts[task.owner] || 0) + 1
  }
  const sorted = Object.entries(ownerCounts).sort((a, b) => b[1] - a[1])
  const [topOwner, topCount] = sorted[0]
  if (topCount / ownedTasks.length >= OWNER_THRESHOLD) return topOwner
  return "shared"
}

export function normalizeFeature(
  feature: RawFeature,
  tasks: RawTask[],
  comments: Record<number, RawComment[]>,
  authors: Record<string, RawCommitAuthor>,
  timelines: Record<number, RawTimelineEvent[]>,
  blockedHistoryAvailable: boolean
): NormalizedFeature {
  const normalizedTasks = tasks.map((task) =>
    normalizeTask(
      task,
      comments[task.issueNumber] || [],
      authors,
      timelines[task.issueNumber] || [],
      blockedHistoryAvailable
    )
  )

  const followUpCount = normalizedTasks.filter((task) => task.origin === "follow-up").length
  const blockedCount = normalizedTasks.filter((task) => task.wasBlocked).length
  const sweptTaskCount = normalizedTasks.filter((task) => task.sweptOrUnreported).length
  const blockedUnavailable = !blockedHistoryAvailable
  let cleanDeliveryStatus: NormalizedFeature["cleanDeliveryStatus"]

  if (blockedUnavailable) {
    cleanDeliveryStatus = "unknown_blocked_history"
  } else if (followUpCount === 0 && blockedCount === 0 && sweptTaskCount === 0) {
    cleanDeliveryStatus = "clean"
  } else {
    cleanDeliveryStatus = "not_clean"
  }

  return {
    issueNumber: feature.issueNumber,
    title: feature.title,
    url: feature.url,
    state: feature.state,
    createdAt: feature.createdAt,
    closedAt: feature.closedAt,
    status: inferFeatureStatus(feature),
    owner: inferFeatureOwner(normalizedTasks),
    tasks: normalizedTasks,
    leadTimeHours: hoursBetween(feature.createdAt, feature.closedAt),
    followUpCount,
    blockedCount,
    blockedUnavailable,
    sweptTaskCount,
    cleanDeliveryStatus,
  }
}
