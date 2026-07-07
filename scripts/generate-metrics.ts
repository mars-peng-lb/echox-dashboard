import fs from "node:fs/promises"
import path from "node:path"

const args = process.argv.slice(2)
const fixtureFlagIndex = args.indexOf("--fixture")
const outFlagIndex = args.indexOf("--out")

const fixturePath =
  fixtureFlagIndex !== -1 ? args[fixtureFlagIndex + 1] : undefined
const outPath = outFlagIndex !== -1 ? args[outFlagIndex + 1] : undefined

async function main() {
  const sourceFile = fixturePath ?? "test/fixtures/sample-github.json"
  const raw = await fs.readFile(path.resolve(sourceFile), "utf8")
  const data = JSON.parse(raw)

  const output = JSON.stringify(data, null, 2)

  if (outPath) {
    await fs.mkdir(path.dirname(path.resolve(outPath)), { recursive: true })
    await fs.writeFile(path.resolve(outPath), output)
    console.log(`Wrote ${outPath}`)
  } else {
    console.log(output)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
