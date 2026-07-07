import fs from "node:fs/promises"
import path from "node:path"
import type { MetricsSnapshot } from "@/metrics"

export async function writeSnapshot(outPath: string, snapshot: MetricsSnapshot): Promise<void> {
  const resolved = path.resolve(outPath)
  await fs.mkdir(path.dirname(resolved), { recursive: true })
  await fs.writeFile(resolved, JSON.stringify(snapshot, null, 2))
}
