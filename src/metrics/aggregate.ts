import { averageHours } from "./durations"
import type { NormalizedFeature, RdMetrics } from "./types"

function tasksOwnedBy(features: NormalizedFeature[], rd: string): NormalizedFeature["tasks"][number][] {
  return features.flatMap((feature) =>
    feature.tasks.filter((task) => task.owner === rd && !task.sweptOrUnreported)
  )
}

export function aggregateMetricsByRd(features: NormalizedFeature[]): RdMetrics[] {
  const rdSet = new Set<string>()
  for (const feature of features) {
    if (feature.owner !== "unknown" && feature.owner !== "shared") rdSet.add(feature.owner)
    for (const task of feature.tasks) {
      if (task.owner !== "unknown") rdSet.add(task.owner)
    }
  }

  return Array.from(rdSet)
    .sort()
    .map((rd) => {
      const completedFeatures = features.filter(
        (feature) => feature.status === "completed" && feature.owner === rd
      )
      const ownedFeatures = features.filter((feature) => feature.owner === rd)
      const sharedFeatures = features.filter(
        (feature) => feature.owner === "shared" && feature.tasks.some((task) => task.owner === rd)
      )
      const ownedTasks = tasksOwnedBy(features, rd)

      const allRdsFeatures = features.filter(
        (feature) => feature.owner === rd || feature.tasks.some((task) => task.owner === rd)
      )
      const anyBlockedUnavailable = allRdsFeatures.some((feature) => feature.blockedUnavailable)

      const leadTimes = completedFeatures
        .map((feature) => feature.leadTimeHours)
        .filter((h): h is number => h !== undefined)

      const cycleTimes = ownedTasks
        .map((task) => task.cycleTimeHours)
        .filter((h): h is number => h !== undefined)

      const completedOwnedTasks = ownedTasks.filter((task) => task.state === "closed")

      const followUpTasks = ownedTasks.filter((task) => task.origin === "follow-up").length
      const plannedTasks = ownedTasks.filter((task) => task.origin === "planned").length
      const followUpRatioDenominator = followUpTasks + plannedTasks
      const followUpRatio =
        followUpRatioDenominator === 0
          ? 0
          : Math.round((followUpTasks / followUpRatioDenominator) * 100) / 100

      const ownedFeatureCount = ownedFeatures.length
      const totalFollowUps = ownedFeatures.reduce((acc, feature) => acc + feature.followUpCount, 0)
      const averageFollowUpCountPerFeature =
        ownedFeatureCount === 0
          ? 0
          : Math.round((totalFollowUps / ownedFeatureCount) * 100) / 100

      const blockedTasks = ownedTasks.filter((task) => task.wasBlocked).length
      const blockedRate = anyBlockedUnavailable
        ? undefined
        : completedOwnedTasks.length === 0
          ? 0
          : Math.round((blockedTasks / completedOwnedTasks.length) * 100) / 100

      const completedOwnedFeatures = ownedFeatures.filter((feature) => feature.status === "completed")
      const cleanDelivered = completedOwnedFeatures.filter(
        (feature) => feature.cleanDeliveryStatus === "clean"
      ).length
      const cleanDeliveryRate =
        completedOwnedFeatures.length === 0 || anyBlockedUnavailable
          ? undefined
          : Math.round((cleanDelivered / completedOwnedFeatures.length) * 100) / 100

      return {
        rd,
        completedFeatureCount: completedFeatures.length,
        featuresOwned: ownedFeatureCount,
        sharedFeaturesParticipated: sharedFeatures.length,
        tasksOwned: ownedTasks.length,
        averageFeatureLeadTimeHours: averageHours(leadTimes),
        averageTaskCycleTimeHours: averageHours(cycleTimes),
        followUpRatio,
        averageFollowUpCountPerFeature,
        blockedRate,
        blockedRateUnavailable: anyBlockedUnavailable,
        cleanDeliveryRate,
      }
    })
}
