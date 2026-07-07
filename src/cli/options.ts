export interface CliOptions {
  repo: string
  out: string
  fixture?: string
}

export function parseCliOptions(argv: string[]): CliOptions {
  const args = argv.slice(2)

  const repoIndex = args.indexOf("--repo")
  const outIndex = args.indexOf("--out")
  const fixtureIndex = args.indexOf("--fixture")

  const repo = repoIndex !== -1 ? args[repoIndex + 1] : undefined
  const out = outIndex !== -1 ? args[outIndex + 1] : "public/metrics.json"
  const fixture = fixtureIndex !== -1 ? args[fixtureIndex + 1] : undefined

  if (!repo && !fixture) {
    throw new Error("Missing required option: --repo owner/repo (or use --fixture for fixture mode)")
  }

  if (repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    throw new Error(`Invalid --repo format: ${repo}. Expected owner/repo`)
  }

  return {
    repo: repo ?? "unknown/unknown",
    out,
    fixture,
  }
}

export function splitRepo(repo: string): { owner: string; repo: string } {
  const [owner, name] = repo.split("/")
  return { owner, repo: name }
}
