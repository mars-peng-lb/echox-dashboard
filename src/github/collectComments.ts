import type { GhRunner } from "./ghRunner"
import type { Comment } from "./types"

export async function collectComments(
  owner: string,
  repo: string,
  taskNumbers: number[],
  runner: GhRunner,
  onFailure?: (number: number, error: unknown) => void,
): Promise<Record<number, Comment[]>> {
  const entries = await Promise.all(
    taskNumbers.map(async (number) => {
      try {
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
      } catch (error) {
        onFailure?.(number, error)
        return [number, [] as Comment[]] as const
      }
    }),
  )
  return Object.fromEntries(entries)
}
