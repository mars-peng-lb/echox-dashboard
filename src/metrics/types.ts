export type RawLabel = { name: string }

export type RawFeature = {
  issueNumber: number
  title: string
  url: string
  state: "open" | "closed"
  labels: string[]
  createdAt: string
  closedAt?: string
}

export type RawTask = {
  issueNumber: number
  featureIssueNumber: number
  title: string
  url: string
  state: "open" | "closed"
  labels: string[]
  createdAt: string
  closedAt?: string
}

export type RawComment = {
  id: number
  createdAt: string
  author: string
  body: string
}

export type RawTimelineEvent = {
  event: "labeled" | "unlabeled" | string
  createdAt: string
  actor?: string
  label?: { name: string }
}

export type RawCommitAuthor = {
  sha: string
  login?: string
  name?: string
  email?: string
}

export type TaskOrigin = "planned" | "follow-up" | "unknown"

export type NormalizedTask = {
  issueNumber: number
  featureIssueNumber: number
  title: string
  url: string
  state: "open" | "closed"
  createdAt: string
  closedAt?: string
  labels: string[]
  origin: TaskOrigin
  commitSha?: string
  author?: string
  owner: string
  sweptOrUnreported: boolean
  cycleTimeHours?: number
  wasBlocked: boolean
}

export type NormalizedFeature = {
  issueNumber: number
  title: string
  url: string
  state: "open" | "closed"
  createdAt: string
  closedAt?: string
  status: "completed" | "in_progress" | "blocked" | "unknown"
  owner: string
  tasks: NormalizedTask[]
  leadTimeHours?: number
  followUpCount: number
  blockedCount: number
  blockedUnavailable: boolean
  sweptTaskCount: number
  cleanDeliveryStatus: "clean" | "not_clean" | "unknown_blocked_history"
}

export type RdMetrics = {
  rd: string
  completedFeatureCount: number
  featuresOwned: number
  sharedFeaturesParticipated: number
  tasksOwned: number
  averageFeatureLeadTimeHours?: number
  averageTaskCycleTimeHours?: number
  followUpRatio: number
  averageFollowUpCountPerFeature: number
  blockedRate?: number
  blockedRateUnavailable: boolean
  cleanDeliveryRate?: number
}

export type MetricsSnapshot = {
  schemaVersion: number
  generatedAt: string
  sourceRepo: string
  warnings: string[]
  blockedHistoryAvailable: boolean
  features: NormalizedFeature[]
  byRd: RdMetrics[]
}
