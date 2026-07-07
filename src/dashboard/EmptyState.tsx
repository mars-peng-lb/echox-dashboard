import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function EmptyState() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard data not found</CardTitle>
        <CardDescription>Run the fixture generator to create metrics.json.</CardDescription>
      </CardHeader>
      <CardContent>
        <code className="block rounded bg-muted p-3 text-sm">
          npm run generate:fixture
        </code>
      </CardContent>
    </Card>
  )
}
