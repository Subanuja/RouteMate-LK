import type { JourneyMode, JourneySample } from '../types'
import type { PlannedJourney } from '../types/transport'
import { formatDurationMinutes } from './duration'

function journeyMode(journey: PlannedJourney): JourneyMode {
  const modes = new Set(journey.legs.map((leg) => leg.transportMode))
  if (modes.size > 1) return 'mixed'
  return modes.has('bus') ? 'bus' : 'train'
}

function describeJourney(journey: PlannedJourney): string {
  const steps = journey.legs.map((leg, index) => {
    const kind = leg.transportMode === 'bus' ? 'Bus' : 'Train'
    return `${index + 1}. ${kind} ${leg.serviceName}: ${leg.origin.name} ${leg.departureTime || 'not published'} to ${leg.destination.name} ${leg.arrivalTime || 'not published'}.`
  })

  if (journey.transferCount === 1 && journey.legs[0]) {
    steps.push(
      `Change at ${journey.legs[0].destination.name}. Waiting time: ${formatDurationMinutes(journey.totalTransferWaitMinutes)}.`,
    )
  }

  steps.push(journey.dataDisclaimer)
  return steps.join(' ')
}

export function toJourneyCard(journey: PlannedJourney): JourneySample {
  const firstLeg = journey.legs[0]
  const lastLeg = journey.legs[journey.legs.length - 1]
  const route =
    journey.legs.length === 1
      ? firstLeg?.serviceName ?? 'Demonstration journey'
      : journey.legs.map((leg) => leg.serviceName).join(' · ')

  return {
    id: journey.id,
    mode: journeyMode(journey),
    route,
    from: journey.origin.name,
    to: journey.destination.name,
    fromStop: firstLeg?.origin.name ?? journey.origin.name,
    toStop: lastLeg?.destination.name ?? journey.destination.name,
    departs: journey.departureTime ?? '',
    arrives: journey.arrivalTime ?? '',
    duration:
      journey.totalDurationMinutes == null
        ? ''
        : formatDurationMinutes(journey.totalDurationMinutes),
    transfers: journey.transferCount,
    fareLkr: journey.fareLkr ?? undefined,
    description: describeJourney(journey),
    dataStatus: journey.dataStatus === 'OFFICIAL' ? 'OFFICIAL' : 'DEMO',
    operator: journey.operator,
    busType: journey.busType,
    fareStatus: journey.fareStatus,
    verificationStatus: journey.verificationStatus,
    intermediateStops: journey.intermediateStops,
    sourceUrl: journey.sourceUrl,
    routeNumber: journey.routeNumber,
  }
}
