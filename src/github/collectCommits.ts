import type { GhRunner } from "./ghRunner"
import type { Comment } from "./types"

const shaPattern = /\b[0-9a-f]{7,40}\b/g

export function parseCommitShas(text: string): string[] {
  const matches = text.match(shaPattern) ?? []
  return [...new Set(matches)]
}

export async function collectCommitAuthors(
  owner: string,
  repo: string,
  commentsByTask: Record<number, Comment[]>,
  runner: GhRunner,
): Promise<Record<string, CommitAuthor>> {
  const shas = new Set<string>()
  for (const comments of Object.values(commentsByTask)) {
    for (const comment of comments) {
      for (const sha of parseCommitShas(comment.body)) {
        shas.add(sha)
      }
    }
  }

  const authors: Record<string, CommitAuthor> = {}
  await Promise.all(
    [...shas].map(async (sha) => {
      try {
        const data = (await runner(["api", `repos/${owner}/${repo}/commits/${sha}`])) as {
          author: { login?: string } | null
          commit: { author: { name?: string; email?: string } }
        }
        authors[sha] = {
          login: data.author?.login,
          name: data.commit?.author?.name,
          email: data.commit?.author?.email,
        }
      } catch {
        // skip unresolved shas
      }
    }),
  )
  return authors
}

export interface CommitAuthor {
  login?: string
  name?: string
  email?: string
}
