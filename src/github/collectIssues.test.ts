// @vitest-environment node
import { describe, expect, it } from "vitest"
import { listFeatureIssues, listTaskIssues, parseParentNumber } from "./collectIssues"
import type { GhRunner } from "./ghRunner"

describe("collectIssues", () => {
  it("lists features with the feature label", async () => {
    const issue = { number: 1, title: "Feature A", url: "http://example.com/1", createdAt: "2026-01-01T00:00:00Z" }
    const calls: string[][] = []
    const runner: GhRunner = async (args) => {
      calls.push(args)
      return [issue]
    }

    const result = await listFeatureIssues("owner", "repo", runner)

    expect(result).toEqual([issue])
    expect(calls[0]).toContain("feature")
  })

  it("lists tasks with the task label", async () => {
    const issue = { number: 2, title: "Task A", url: "http://example.com/2", createdAt: "2026-01-02T00:00:00Z", closedAt: "2026-01-03T00:00:00Z" }
    const calls: string[][] = []
    const runner: GhRunner = async (args) => {
      calls.push(args)
      return [issue]
    }

    const result = await listTaskIssues("owner", "repo", runner)

    expect(result).toEqual([issue])
    expect(calls[0]).toContain("task")
  })

  it.each([
    ["parent #10", 10],
    ["Parent #42", 42],
    ["no parent here", undefined],
  ])("parses parent number from %p", (body, expected) => {
    expect(parseParentNumber(body)).toBe(expected)
  })
})
