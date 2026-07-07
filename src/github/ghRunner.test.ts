// @vitest-environment node
import { describe, expect, it } from "vitest"
import { createGhRunner } from "./ghRunner"

describe("createGhRunner", () => {
  it("throws a clear error when gh output is not valid JSON", async () => {
    const runner = createGhRunner()
    await expect(runner(["--version"])).rejects.toThrow("gh output is not valid JSON")
  })
})
