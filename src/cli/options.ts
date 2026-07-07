export interface CliOptions {
  repo: string
  out: string
  fixture?: string
}

function nextValue(args: string[], flag: string): string | undefined {
  const index = args.indexOf(flag)
  if (index === -1) return undefined
  const value = args[index + 1]
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`Missing required value for ${flag}`)
  }
  return value
}

export function parseCliOptions(argv: string[]): CliOptions {
  const args = argv.slice(2)

  const repo = nextValue(args, "--repo")
  const out = nextValue(args, "--out") ?? "public/metrics.json"
  const fixture = nextValue(args, "--fixture")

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
