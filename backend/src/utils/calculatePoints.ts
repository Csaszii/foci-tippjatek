export function calculatePoints(predHome: number, predAway: number, liveHome: number, liveAway: number): number {
  if (predHome === liveHome && predAway === liveAway) return 3
  const predOutcome = predHome > predAway ? 1 : predHome < predAway ? 2 : 0
  const liveOutcome = liveHome > liveAway ? 1 : liveHome < liveAway ? 2 : 0
  return predOutcome === liveOutcome ? 1 : 0
}