import type { GhRunner } from "./ghRunner"
import type { GitHubIssue } from "./types"

export async function listFeatureIssues(
  owner: string,
  repo: string,
  runner: GhRunner,
): Promise<GitHubIssue[]> {
  return (await runner([
    "issue",
    "list",
    "--repo",
    `${owner}/${repo}`,
    "--label",
    "feature",
    "--state",
    "all",
    "--json",
    "number,title,url,body,state,labels,assignees,createdAt,closedAt",
  ])) as GitHubIssue[]
}

export async function listTaskIssues(
  owner: string,
  repo: string,
  runner: GhRunner,
): Promise<GitHubIssue[]> {
  return (await runner([
    "issue",
    "list",
    "--repo",
    `${owner}/${repo}`,
    "--label",
    "task",
    "--state",
    "all",
    "--json",
    "number,title,url,body,state,labels,assignees,createdAt,closedAt",
  ])) as GitHubIssue[]
}

export function parseParentNumber(body: string): number | undefined {
  const match = /parent\s*#(\d+)/i.exec(body)
  return match?.[1] ? Number(match[1]) : undefined
}
