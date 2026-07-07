import type { GhRunner } from "./ghRunner"
import type { Comment } from "./types"

export async function collectComments(
  owner: string,
  repo: string,
  taskNumbers: number[],
  runner: GhRunner,
): Promise<Record<number, Comment[]>> {
  const entries = await Promise.all(
    taskNumbers.map(async (number) => {
      const data = (await runner([
        "issue",
        "view",
        String(number),
        "--repo",
        `${owner}/${repo}`,
        "--json",
        "comments",
      ])) as { comments: Comment[] }
      return [number, data.comments] as const
    }),
  )
  return Object.fromEntries(entries)
}
