export interface Label {
  name: string
}

export interface Assignee {
  login: string
}

export interface GitHubIssue {
  number: number
  title: string
  url: string
  body: string
  state: string
  labels: Label[]
  assignees: Assignee[]
  createdAt: string
  closedAt?: string
}

export interface Comment {
  id: number
  body: string
  createdAt: string
  author?: { login?: string }
}

export interface TimelineItem {
  type: string
  createdAt?: string
  label?: { name: string }
}

export interface CollectedGitHubData {
  features: GitHubIssue[]
  tasks: Array<GitHubIssue & { parentFeatureNumber?: number }>
  taskComments: Record<number, Comment[]>
  taskTimeline: Record<number, TimelineItem[]>
  blockedHistoryAvailable: boolean
  commitAuthors: Record<string, CommitAuthor>
  warnings: string[]
}

export interface CommitAuthor {
  login?: string
  name?: string
  email?: string
}
