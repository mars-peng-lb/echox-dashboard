import { describe, expect, it } from "vitest"
import { loadMetrics } from "./loadMetrics"

describe("loadMetrics", () => {
  it("returns null when fetch fails", async () => {
    const result = await loadMetrics("/nonexistent-metrics.json")
    expect(result).toBeNull()
  })

  it("returns snapshot for valid metrics.json", async () => {
    const snapshot = {
      schemaVersion: 1,
      generatedAt: "2026-01-01T00:00:00Z",
      sourceRepo: "test/repo",
      warnings: [],
      blockedHistoryAvailable: true,
      features: [],
      byRd: [],
    }
    window.fetch = async () =>
      ({
        ok: true,
        json: async () => snapshot,
      } as Response)
    const result = await loadMetrics()
    expect(result).toEqual(snapshot)
  })

  it("returns null for invalid json", async () => {
    window.fetch = async () =>
      ({
        ok: true,
        json: async () => ({ not: "a snapshot" }),
      } as Response)
    const result = await loadMetrics()
    expect(result).toBeNull()
  })
})
