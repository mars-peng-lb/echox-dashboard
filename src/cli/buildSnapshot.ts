import type { CollectedGitHubData, Comment, CommitAuthor, GitHubIssue, TimelineItem } from "@/github/types"
import { aggregateMetricsByRd, normalizeFeature } from "@/metrics"
import type { MetricsSnapshot, NormalizedFeature, RawComment, RawCommitAuthor, RawFeature, RawTask, RawTimelineEvent } from "@/metrics/types"

const SCHEMA_VERSION = 1

function ghIssueToRawFeature(issue: GitHubIssue): RawFeature {
  return {
    issueNumber: issue.number,
    title: issue.title,
    url: issue.url,
    state: issue.state === "closed" ? "closed" : "open",
    labels: issue.labels.map((label) => label.name),
    createdAt: issue.createdAt,
    closedAt: issue.closedAt,
  }
}

function ghIssueToRawTask(issue: GitHubIssue & { parentFeatureNumber?: number }): RawTask {
  if (!issue.parentFeatureNumber) {
    throw new Error(`Task #${issue.number} has no parent feature`)
  }
  return {
    issueNumber: issue.number,
    featureIssueNumber: issue.parentFeatureNumber,
    title: issue.title,
    url: issue.url,
    state: issue.state === "closed" ? "closed" : "open",
    labels: issue.labels.map((label) => label.name),
    createdAt: issue.createdAt,
    closedAt: issue.closedAt,
  }
}

function ghCommentToRawComment(comment: Comment): RawComment {
  return {
    id: comment.id,
    createdAt: comment.createdAt,
    author: comment.author?.login ?? "unknown",
    body: comment.body,
  }
}

function ghTimelineToRawTimeline(event: TimelineItem): RawTimelineEvent {
  return {
    event: event.type,
    createdAt: event.createdAt ?? new Date().toISOString(),
    label: event.label,
  }
}

function ghCommitAuthorToRawCommitAuthor(sha: string, author: CommitAuthor): RawCommitAuthor {
  return {
    sha,
    login: author.login,
    name: author.name,
    email: author.email,
  }
}

export function buildSnapshot(
  repo: string,
  data: CollectedGitHubData,
  now: Date = new Date()
): MetricsSnapshot {
  const featureByNumber = new Map(data.features.map((f) => [f.number, f]))
  const tasksByFeature = new Map<number, CollectedGitHubData["tasks"]>()

  for (const task of data.tasks) {
    const parent = task.parentFeatureNumber
    if (!parent || !featureByNumber.has(parent)) continue
    const list = tasksByFeature.get(parent) ?? []
    list.push(task)
    tasksByFeature.set(parent, list)
  }

  const rawComments: Record<number, RawComment[]> = {}
  const rawTimelines: Record<number, RawTimelineEvent[]> = {}
  for (const [number, comments] of Object.entries(data.taskComments)) {
    rawComments[Number(number)] = comments.map(ghCommentToRawComment)
    rawTimelines[Number(number)] = (data.taskTimeline[Number(number)] ?? []).map(ghTimelineToRawTimeline)
  }

  const rawAuthors: Record<string, RawCommitAuthor> = {}
  for (const [sha, author] of Object.entries(data.commitAuthors)) {
    rawAuthors[sha] = ghCommitAuthorToRawCommitAuthor(sha, author)
  }

  const normalizedFeatures: NormalizedFeature[] = []
  for (const feature of data.features) {
    const tasks = tasksByFeature.get(feature.number) ?? []
    normalizedFeatures.push(
      normalizeFeature(
        ghIssueToRawFeature(feature),
        tasks.map(ghIssueToRawTask),
        rawComments,
        rawAuthors,
        rawTimelines,
        data.blockedHistoryAvailable
      )
    )
  }

  const unresolvedFeatureOwners = normalizedFeatures
    .filter((feature) => feature.owner === "unknown")
    .map((feature) => feature.issueNumber)
  const unresolvedTaskOwners = normalizedFeatures
    .flatMap((feature) => feature.tasks.filter((task) => task.owner === "unknown"))
    .map((task) => ({ feature: task.featureIssueNumber, task: task.issueNumber }))

  const warnings = [...data.warnings]
  if (unresolvedFeatureOwners.length > 0) {
    warnings.push(`Unresolved owners for features: ${unresolvedFeatureOwners.join(", ")}`)
  }
  if (unresolvedTaskOwners.length > 0) {
    warnings.push(
      `Unresolved owners for tasks: ${unresolvedTaskOwners.map((t) => `#${t.task}`).join(", ")}`
    )
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: now.toISOString(),
    sourceRepo: repo,
    warnings,
    blockedHistoryAvailable: data.blockedHistoryAvailable,
    features: normalizedFeatures,
    byRd: aggregateMetricsByRd(normalizedFeatures),
  }
}
