import type { GhRunner } from "./ghRunner"
import type { TimelineItem } from "./types"

export async function collectTimeline(
  owner: string,
  repo: string,
  taskNumbers: number[],
  runner: GhRunner,
): Promise<{ items: Record<number, TimelineItem[]>; available: boolean; warnings: string[] }> {
  let available = true
  const warnings: string[] = []

  let failed = false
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
          "timelineItems",
        ])) as { timelineItems: TimelineItem[] }
        return [number, data.timelineItems] as const
      } catch (error) {
        failed = true
        warnings.push(`Timeline unavailable for issue #${number}: ${formatError(error)}`)
        return [number, [] as TimelineItem[]] as const
      }
    }),
  )

  if (!available || failed) {
    available = false
    warnings.unshift("Timeline unavailable for one or more issues")
  }
  return { items: Object.fromEntries(entries), available, warnings }
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
