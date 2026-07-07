import { describe, expect, it } from "vitest"
import { parseCommitLine, findTaskCommitSha } from "./reportParser"

describe("parseCommitLine", () => {
  it("extracts sha from report commit line", () => {
    expect(parseCommitLine("**Commit:** abc123")).toBe("abc123")
  })

  it("returns undefined for none", () => {
    expect(parseCommitLine("**Commit:** none")).toBeUndefined()
  })

  it("ignores surrounding whitespace", () => {
    expect(parseCommitLine("  **Commit:**  def456  ")).toBe("def456")
  })

  it("returns undefined when no commit line", () => {
    expect(parseCommitLine("Some other content")).toBeUndefined()
  })
})

describe("findTaskCommitSha", () => {
  it("finds latest commit line across comments", () => {
    const comments = [
      { id: 1, createdAt: "2026-01-01", author: "@alice", body: "**Commit:** first" },
      { id: 2, createdAt: "2026-01-02", author: "@bob", body: "updated\n**Commit:** second" },
    ]
    expect(findTaskCommitSha(comments)).toBe("second")
  })

  it("ignores none commits", () => {
    const comments = [
      { id: 1, createdAt: "2026-01-02", author: "@alice", body: "**Commit:** none" },
      { id: 2, createdAt: "2026-01-01", author: "@alice", body: "**Commit:** abc123" },
    ]
    expect(findTaskCommitSha(comments)).toBe("abc123")
  })

  it("returns undefined when all comments are none", () => {
    const comments = [
      { id: 1, createdAt: "2026-01-01", author: "@alice", body: "**Commit:** none" },
    ]
    expect(findTaskCommitSha(comments)).toBeUndefined()
  })

  it("returns undefined for empty comments", () => {
    expect(findTaskCommitSha([])).toBeUndefined()
  })
})
