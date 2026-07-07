import type { RawComment } from "./types"

export function parseCommitLine(line: string): string | undefined {
  const match = line.match(/^\s*\*\*Commit:\*\*\s*(\S+)\s*$/m)
  if (!match) return undefined
  const sha = match[1].trim()
  return sha === "none" ? undefined : sha
}

export function findTaskCommitSha(comments: RawComment[]): string | undefined {
  const sorted = [...comments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
  for (const comment of sorted) {
    const sha = parseCommitLine(comment.body)
    if (sha) return sha
  }
  return undefined
}
