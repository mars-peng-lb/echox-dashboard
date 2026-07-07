import { describe, expect, it } from "vitest"
import { parseCliOptions, splitRepo } from "./options"

describe("parseCliOptions", () => {
  it("parses --repo and --out", () => {
    const options = parseCliOptions(["node", "script", "--repo", "owner/repo", "--out", "out.json"])
    expect(options.repo).toBe("owner/repo")
    expect(options.out).toBe("out.json")
    expect(options.fixture).toBeUndefined()
  })

  it("defaults out to public/metrics.json", () => {
    const options = parseCliOptions(["node", "script", "--repo", "owner/repo"])
    expect(options.out).toBe("public/metrics.json")
  })

  it("allows fixture mode without repo", () => {
    const options = parseCliOptions(["node", "script", "--fixture", "fixture.json"])
    expect(options.fixture).toBe("fixture.json")
    expect(options.repo).toBe("unknown/unknown")
  })

  it("rejects missing repo and fixture", () => {
    expect(() => parseCliOptions(["node", "script"])).toThrow("--repo")
  })

  it("rejects invalid repo format", () => {
    expect(() => parseCliOptions(["node", "script", "--repo", "invalid"])).toThrow("Invalid --repo format")
  })

  it.each([
    ["--out", ["--repo", "owner/repo", "--out"]],
    ["--repo", ["--repo", "--out", "out.json"]],
    ["--fixture", ["--fixture", "--out", "out.json"]],
  ])("rejects missing value for %s", (_flag, argv) => {
    expect(() => parseCliOptions(["node", "script", ...argv])).toThrow("Missing required value")
  })
})

describe("splitRepo", () => {
  it("splits owner and repo", () => {
    expect(splitRepo("owner/repo")).toEqual({ owner: "owner", repo: "repo" })
  })
})
