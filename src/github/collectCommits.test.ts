// @vitest-environment node
import { describe, expect, it } from "vitest"
import { parseCommitShas } from "./collectCommits"

describe("parseCommitShas", () => {
  it.each([
    ["Merged in abc1234", ["abc1234"]],
    ["Fixed in 0123456789abcdef0123456789abcdef01234567", ["0123456789abcdef0123456789abcdef01234567"]],
    ["See abc1234 and def5678", ["abc1234", "def5678"]],
    ["no sha here", []],
  ])("extracts shas from %p", (text, expected) => {
    expect(parseCommitShas(text)).toEqual(expected)
  })
})
