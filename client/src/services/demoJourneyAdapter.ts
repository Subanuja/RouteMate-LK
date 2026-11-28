import { demoJourneys } from '../data/demoJourneys'
import type { JourneyMode, JourneySample, JourneySearchValues, TransportMode } from '../types'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function normalise(value: string): string {
  return value.trim().toLowerCase()
}

function matchesPlace(place: string, query: string): boolean {
  const haystack = normalise(place)
  const needle = normalise(query)
  return haystack === needle || haystack.includes(needle) || needle.includes(haystack)
}

function matchesMode(journeyMode: JourneyMode, searchMode: TransportMode): boolean {
  if (searchMode === 'both') return true
  if (searchMode === 'bus') return journeyMode === 'bus' || journeyMode === 'mixed'
  return journeyMode === 'train' || journeyMode === 'mixed'
}

// Mock adapter for Phase 03. Phase 04 can replace this with the real engine.
export async function searchDemoJourneys(
  values: JourneySearchValues,
): Promise<JourneySample[]> {
  await delay(450)

  return demoJourneys.filter(
    (journey) =>
      matchesPlace(journey.from, values.from) &&
      matchesPlace(journey.to, values.to) &&
      matchesMode(journey.mode, values.mode),
  )
}
