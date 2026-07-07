import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Warnings } from "./Warnings"

describe("Warnings", () => {
  it("renders warnings as a list", () => {
    render(<Warnings warnings={["Warning one", "Warning two"]} />)
    expect(screen.getByText("Warning one")).toBeInTheDocument()
    expect(screen.getByText("Warning two")).toBeInTheDocument()
  })

  it("returns nothing when warnings array is empty", () => {
    const { container } = render(<Warnings warnings={[]} />)
    expect(container.firstChild).toBeNull()
  })
})
