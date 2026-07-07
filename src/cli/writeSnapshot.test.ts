import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { writeSnapshot } from "./writeSnapshot"

describe("writeSnapshot", () => {
  it("writes JSON to the configured path", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "metrics-"))
    const file = path.join(dir, "public", "metrics.json")
    const snapshot = {
      schemaVersion: 1,
      generatedAt: "2026-01-01T00:00:00.000Z",
      sourceRepo: "owner/repo",
      warnings: [],
      blockedHistoryAvailable: true,
      features: [],
      byRd: [],
    }

    await writeSnapshot(file, snapshot)

    const content = await fs.readFile(file, "utf8")
    expect(JSON.parse(content)).toEqual(snapshot)
  })
})
