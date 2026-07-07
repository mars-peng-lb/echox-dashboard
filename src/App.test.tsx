import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import App from "./App"

describe("App", () => {
  it("renders dashboard title", () => {
    render(<App />)
    expect(screen.getByText(/EchoX Dashboard/i)).toBeInTheDocument()
  })

  it("renders sample status table", () => {
    render(<App />)
    expect(screen.getByText(/Sample status table/i)).toBeInTheDocument()
    expect(screen.getByText(/Auth flow/i)).toBeInTheDocument()
  })
})
