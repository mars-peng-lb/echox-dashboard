import fs from "node:fs/promises"
import path from "node:path"
import { collectFromGitHub } from "@/github"
import type { CollectedGitHubData } from "@/github/types"
import { buildSnapshot } from "@/cli/buildSnapshot"
import { parseCliOptions, splitRepo } from "@/cli/options"
import { writeSnapshot } from "@/cli/writeSnapshot"

async function verifyGhAuth() {
  const { execFile } = await import("node:child_process")
  return new Promise<void>((resolve, reject) => {
    execFile("gh", ["auth", "status", "--hostname", "github.com"], { encoding: "utf8" }, (error) => {
      if (error) {
        reject(new Error("GitHub CLI is not authenticated. Run `gh auth login` and try again."))
      } else {
        resolve()
      }
    })
  })
}

async function loadFixture(fixturePath: string): Promise<CollectedGitHubData> {
  const raw = await fs.readFile(path.resolve(fixturePath), "utf8")
  return JSON.parse(raw) as CollectedGitHubData
}

async function main() {
  const options = parseCliOptions(process.argv)

  let data: CollectedGitHubData
  if (options.fixture) {
    data = await loadFixture(options.fixture)
  } else {
    await verifyGhAuth()
    const { owner, repo } = splitRepo(options.repo)
    data = await collectFromGitHub({ owner, repo })
  }

  const snapshot = buildSnapshot(options.repo, data)
  await writeSnapshot(options.out, snapshot)
  console.log(`Wrote ${options.out}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
