import { describe, expect, it } from "vitest"
import { hoursBetween, averageHours } from "./durations"

describe("hoursBetween", () => {
  it("computes hours between ISO timestamps", () => {
    expect(hoursBetween("2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z")).toBe(24)
  })

  it("returns undefined when end is missing", () => {
    expect(hoursBetween("2026-01-01T00:00:00Z", undefined)).toBeUndefined()
  })

  it("returns undefined when start is missing", () => {
    expect(hoursBetween(undefined, "2026-01-02T00:00:00Z")).toBeUndefined()
  })

  it("rounds to two decimals", () => {
    expect(hoursBetween("2026-01-01T00:00:00Z", "2026-01-01T06:30:00Z")).toBe(6.5)
  })
})

describe("averageHours", () => {
  it("computes average hours", () => {
    expect(averageHours([24, 48, 72])).toBe(48)
  })

  it("returns undefined for empty array", () => {
    expect(averageHours([])).toBeUndefined()
  })

  it("returns undefined when values are empty", () => {
    expect(averageHours(undefined)).toBeUndefined()
  })
})
