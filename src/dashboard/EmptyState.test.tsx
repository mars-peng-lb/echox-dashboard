import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { EmptyState } from "./EmptyState"

describe("EmptyState", () => {
  it("displays the generate fixture command", () => {
    render(<EmptyState />)
    expect(screen.getByText(/npm run generate:fixture/i)).toBeInTheDocument()
  })
})
