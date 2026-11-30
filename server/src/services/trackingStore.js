/**
 * Keeps the newest GPS report for each vehicle.
 * Used by tests. The running server uses MongoDB when MONGODB_URI is set.
 */

export function createMemoryTrackingStore() {
  const positions = new Map()

  return {
    async upsert(position) {
      positions.set(position.vehicleId, position)
      return position
    },

    async findFresh({ routeNumber, cutoff }) {
      const oldest = cutoff.toISOString()
      return [...positions.values()].filter((position) => {
        if (position.recordedAt < oldest) return false
        if (routeNumber && position.routeNumber !== routeNumber) return false
        return position.dataKind === 'LIVE_GPS'
      })
    },

    async findLatest({ routeNumber }) {
      return (
        [...positions.values()]
          .filter((position) => position.dataKind === 'LIVE_GPS')
          .filter((position) => !routeNumber || position.routeNumber === routeNumber)
          .sort((left, right) => right.recordedAt.localeCompare(left.recordedAt))[0] ?? null
      )
    },
  }
}
