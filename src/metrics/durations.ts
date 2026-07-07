export function hoursBetween(
  start: string | undefined,
  end: string | undefined
): number | undefined {
  if (!start || !end) return undefined
  const startMs = new Date(start).getTime()
  const endMs = new Date(end).getTime()
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return undefined
  const hours = (endMs - startMs) / (1000 * 60 * 60)
  return Math.round(hours * 100) / 100
}

export function averageHours(values: number[] | undefined): number | undefined {
  if (!values || values.length === 0) return undefined
  const sum = values.reduce((acc, v) => acc + v, 0)
  return Math.round((sum / values.length) * 100) / 100
}
