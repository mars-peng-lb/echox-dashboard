// @vitest-environment node
import { describe, expect, it, vi } from "vitest"
import type { GhRunner } from "./ghRunner"
import { collectFromGitHub } from "./index"

function makeFakeRunner(
  responses: Record<string, unknown>,
  onUnexpected?: (args: string[]) => unknown,
): GhRunner {
  return vi.fn(async (args: string[]) => {
    const key = args.join(" ")
    if (!Object.prototype.hasOwnProperty.call(responses, key)) {
      if (onUnexpected) return onUnexpected(args)
      throw new Error(`Unexpected gh call: ${key}`)
    }
    const response = responses[key]
    if (response instanceof Error) throw response
    return response
  })
}

const featureListArgs = [
  "issue",
  "list",
  "--repo",
  "owner/repo",
  "--label",
  "feature",
  "--state",
  "all",
  "--json",
  "number,title,url,body,state,labels,assignees,createdAt,closedAt",
]

const taskListArgs = [
  "issue",
  "list",
  "--repo",
  "owner/repo",
  "--label",
  "task",
  "--state",
  "all",
  "--json",
  "number,title,url,body,state,labels,assignees,createdAt,closedAt",
]

const featureIssue = {
  number: 10,
  title: "Authentication flow",
  body: "",
  state: "open",
  labels: [{ name: "feature" }],
  assignees: [{ login: "alice" }],
}

const taskIssue = {
  number: 20,
  title: "Login UI",
  body: "",
  state: "open",
  labels: [{ name: "task" }],
  assignees: [{ login: "alice" }],
}

describe("collectFromGitHub", () => {
  it("lists features and resolves linked tasks through sub-issues", async () => {
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: [taskIssue],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary": {
        subIssues: [{ number: 20 }],
      },
      "issue view 20 --repo owner/repo --json comments": { comments: [] },
      "issue view 20 --repo owner/repo --json timelineItems": { timelineItems: [] },
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.features).toEqual([featureIssue])
    expect(data.tasks).toEqual([{ ...taskIssue, parentFeatureNumber: 10 }])
    expect(data.warnings).toEqual([])
  })

  it("falls back to parsing parent #N from the task body when sub-issues are unavailable", async () => {
    const taskWithParent = { ...taskIssue, body: "parent #10" }
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: [taskWithParent],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary":
        new Error("sub-issues not supported"),
      "issue view 20 --repo owner/repo --json comments": { comments: [] },
      "issue view 20 --repo owner/repo --json timelineItems": { timelineItems: [] },
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.features).toEqual([featureIssue])
    expect(data.tasks).toEqual([{ ...taskWithParent, parentFeatureNumber: 10 }])
  })

  it("fetches comments for tasks", async () => {
    const comment = {
      id: 101,
      body: "Looks good",
      createdAt: "2026-05-02T10:00:00Z",
      author: { login: "bob" },
    }
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: [taskIssue],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary": {
        subIssues: [{ number: 20 }],
      },
      "issue view 20 --repo owner/repo --json comments": { comments: [comment] },
      "issue view 20 --repo owner/repo --json timelineItems": { timelineItems: [] },
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.taskComments[20]).toEqual([comment])
  })

  it("flags blocked history unavailable and records a warning when timeline lookup fails", async () => {
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: [taskIssue],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary": {
        subIssues: [{ number: 20 }],
      },
      "issue view 20 --repo owner/repo --json comments": { comments: [] },
      "issue view 20 --repo owner/repo --json timelineItems": new Error("timeline disabled"),
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.blockedHistoryAvailable).toBe(false)
    expect(data.taskTimeline[20]).toEqual([])
    expect(data.warnings.some((w) => w.includes("Timeline unavailable"))).toBe(true)
  })

  it("resolves commit authors from task comments", async () => {
    const sha = "abc1234"
    const comment = {
      id: 102,
      body: `Merged in ${sha}`,
      createdAt: "2026-05-03T10:00:00Z",
      author: { login: "charlie" },
    }
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: [taskIssue],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary": {
        subIssues: [{ number: 20 }],
      },
      "issue view 20 --repo owner/repo --json comments": { comments: [comment] },
      "issue view 20 --repo owner/repo --json timelineItems": { timelineItems: [] },
      [`api repos/owner/repo/commits/${sha}`]: {
        author: { login: "alice" },
        commit: { author: { name: "Alice Smith", email: "alice@example.com" } },
      },
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.commitAuthors[sha]).toEqual({
      login: "alice",
      name: "Alice Smith",
      email: "alice@example.com",
    })
  })

  it("falls back to commit.author.name when author.login is missing", async () => {
    const sha = "def5678"
    const comment = { id: 103, body: `commit ${sha}`, createdAt: "2026-05-04T10:00:00Z" }
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: [taskIssue],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary": {
        subIssues: [{ number: 20 }],
      },
      "issue view 20 --repo owner/repo --json comments": { comments: [comment] },
      "issue view 20 --repo owner/repo --json timelineItems": { timelineItems: [] },
      [`api repos/owner/repo/commits/${sha}`]: {
        author: null,
        commit: { author: { name: "Bob Builder", email: "bob@example.com" } },
      },
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.commitAuthors[sha]).toEqual({
      login: undefined,
      name: "Bob Builder",
      email: "bob@example.com",
    })
  })

  it("warns but keeps other task comments when one task comment fetch fails", async () => {
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [{ ...featureIssue, number: 10 }],
      [taskListArgs.join(" ")]: [
        { ...taskIssue, number: 20 },
        { ...taskIssue, number: 21, title: "Task B" },
      ],
      "issue view 10 --repo owner/repo --json subIssues,parent,subIssuesSummary": {
        subIssues: [{ number: 20 }, { number: 21 }],
      },
      "issue view 20 --repo owner/repo --json comments": new Error("not found"),
      "issue view 21 --repo owner/repo --json comments": { comments: [{ id: 1, body: "OK", createdAt: "2026-05-01T00:00:00Z" }] },
      "issue view 20 --repo owner/repo --json timelineItems": { timelineItems: [] },
      "issue view 21 --repo owner/repo --json timelineItems": { timelineItems: [] },
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.taskComments[20]).toEqual([])
    expect(data.taskComments[21]).toEqual([{ id: 1, body: "OK", createdAt: "2026-05-01T00:00:00Z" }])
    expect(data.warnings.some((w) => w.includes("comments") && w.includes("#20"))).toBe(true)
  })

  it("returns partial data with warnings instead of failing when a lookup fails", async () => {
    const responses: Record<string, unknown> = {
      [featureListArgs.join(" ")]: [featureIssue],
      [taskListArgs.join(" ")]: new Error("rate limited"),
    }

    const data = await collectFromGitHub({
      owner: "owner",
      repo: "repo",
      runner: makeFakeRunner(responses),
    })

    expect(data.features).toEqual([featureIssue])
    expect(data.tasks).toEqual([])
    expect(data.warnings.some((w) => w.includes("task issues"))).toBe(true)
  })
})
