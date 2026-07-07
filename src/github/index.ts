import { createGhRunner, type GhRunner } from "./ghRunner"
import { listFeatureIssues, listTaskIssues, parseParentNumber } from "./collectIssues"
import { collectComments } from "./collectComments"
import { collectTimeline } from "./collectTimeline"
import { collectCommitAuthors } from "./collectCommits"
import type { CollectedGitHubData, GitHubIssue } from "./types"

export interface CollectOptions {
  owner: string
  repo: string
  runner?: GhRunner
}

export async function collectFromGitHub({
  owner,
  repo,
  runner = createGhRunner(),
}: CollectOptions): Promise<CollectedGitHubData> {
  const warnings: string[] = []
  let features: GitHubIssue[] = []
  let tasks: GitHubIssue[] = []

  try {
    features = await listFeatureIssues(owner, repo, runner)
  } catch (error) {
    warnings.push(`Unable to list feature issues: ${formatError(error)}`)
  }

  try {
    tasks = await listTaskIssues(owner, repo, runner)
  } catch (error) {
    warnings.push(`Unable to list task issues: ${formatError(error)}`)
  }

  const tasksWithParent = await resolveTaskParents(owner, repo, features, tasks, runner, warnings)

  const [taskComments, { items: taskTimeline, available: blockedHistoryAvailable, warnings: timelineWarnings }] =
    await Promise.all([
      collectComments(owner, repo, tasksWithParent.map((task) => task.number), runner).catch((error) => {
        warnings.push(`Unable to collect task comments: ${formatError(error)}`)
        return {}
      }),
      collectTimeline(owner, repo, tasksWithParent.map((task) => task.number), runner),
    ])

  warnings.push(...timelineWarnings)

  const commitAuthors = await collectCommitAuthors(owner, repo, taskComments, runner).catch((error) => {
    warnings.push(`Unable to resolve commit authors: ${formatError(error)}`)
    return {}
  })

  return {
    features,
    tasks: tasksWithParent,
    taskComments,
    taskTimeline,
    blockedHistoryAvailable,
    commitAuthors,
    warnings,
  }
}

async function resolveTaskParents(
  owner: string,
  repo: string,
  features: GitHubIssue[],
  tasks: GitHubIssue[],
  runner: GhRunner,
  warnings: string[],
): Promise<Array<GitHubIssue & { parentFeatureNumber?: number }>> {
  const resolved = await Promise.all(
    (tasks ?? []).map(async (task) => {
      const parentFromBody = parseParentNumber(task.body)

      for (const feature of features) {
        try {
          const data = (await runner([
            "issue",
            "view",
            String(feature.number),
            "--repo",
            `${owner}/${repo}`,
            "--json",
            "subIssues,parent,subIssuesSummary",
          ])) as { subIssues?: Array<{ number: number }> }
          if (data.subIssues?.some((sub) => sub.number === task.number)) {
            return { ...task, parentFeatureNumber: feature.number }
          }
        } catch (error) {
          warnings.push(`Unable to read sub-issues for #${feature.number}: ${formatError(error)}`)
        }
      }

      if (parentFromBody) {
        return { ...task, parentFeatureNumber: parentFromBody }
      }

      return task
    }),
  )

  return resolved
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
