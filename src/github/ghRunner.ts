import { execFile } from "node:child_process"

function parseJson<T>(text: string): T {
  try {
    return JSON.parse(text) as T
  } catch (error) {
    throw new Error(`gh output is not valid JSON: ${error instanceof Error ? error.message : error}`)
  }
}

export interface GhRunner {
  (args: string[]): Promise<unknown>
}

export function createGhRunner(): GhRunner {
  return async (args: string[]) => {
    try {
      const { stdout } = await execFileAsync("gh", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 })
      return parseJson(stdout ?? "")
    } catch (error) {
      throw error instanceof Error ? error : new Error(String(error))
    }
  }
}

function execFileAsync(
  file: string,
  args: string[],
  options: { encoding?: BufferEncoding; maxBuffer?: number },
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = execFile(file, args, options, (error, stdout, stderr) => {
      if (error) {
        reject(error)
        return
      }
      resolve({ stdout: stdout ?? "", stderr: stderr ?? "" })
    })
    if (!child) {
      reject(new Error(`Failed to spawn ${file}`))
    }
  })
}
