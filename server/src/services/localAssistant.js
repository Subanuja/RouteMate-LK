/**
 * Answers a journey question from the local planner when Gemini cannot reply.
 * It never invents times. If two known stops are not in the message, it only
 * explains that the AI service is busy.
 */

import { transportStops } from '../data/transportStops.js'
import { executeSearchTransportJourneys } from './journeyTool.js'

function mentionedStops(message) {
  const lower = message.toLowerCase()
  return transportStops
    .filter((stop) => lower.includes(stop.name.toLowerCase()))
    .sort(
      (left, right) =>
        lower.indexOf(left.name.toLowerCase()) - lower.indexOf(right.name.toLowerCase()),
    )
}

function transportMode(message) {
  const asksTrain = /\btrain\b/i.test(message)
  const asksBus = /\bbus\b/i.test(message)
  if (asksTrain && !asksBus) return 'train'
  if (asksBus && !asksTrain) return 'bus'
  return 'both'
}

function describeJourney(journey, index) {
  const first = journey.legs[0]
  const last = journey.legs[journey.legs.length - 1]
  const kind = first.transportMode === 'bus' ? 'Bus' : 'Train'
  const transfer =
    journey.transferCount === 1 ? '1 transfer' : `${journey.transferCount} transfers`
  return `${index + 1}. ${kind} ${first.serviceName}: departs ${first.departureTime}, arrives ${last.arrivalTime}, ${transfer}.`
}

export function localPlannerReply(message) {
  const stops = mentionedStops(message)
  const origin = stops[0]
  const destination = stops[1]

  if (!origin || !destination || origin.id === destination.id) {
    return {
      reply:
        'RouteMate AI is busy right now, so Gemini could not answer. Ask for a journey between two listed stops, such as Colombo Fort and Kandy, and the local demonstration planner will show the options.',
      interactionId: null,
      journeys: [],
      toolUsed: false,
      dataStatus: 'DEMO',
      disclaimer:
        'Gemini did not write this reply. Demonstration schedules are not live or officially verified.',
    }
  }

  const executed = executeSearchTransportJourneys({
    originName: origin.name,
    destinationName: destination.name,
    transportMode: transportMode(message),
    departureTime: '00:00',
    maxTransfers: 1,
    sortBy: 'FASTEST',
  })
  const journeys = executed.journeys ?? []
  const summary = journeys.length
    ? journeys.slice(0, 3).map(describeJourney).join('\n')
    : 'No demonstration journey was found between these stops.'

  return {
    reply: `RouteMate AI is busy right now, so this answer comes from the local demonstration planner, not Gemini.\n\n${origin.name} to ${destination.name}:\n${summary}\n\nThese times are demonstration data, not a live timetable.`,
    interactionId: null,
    journeys,
    toolUsed: true,
    dataStatus: 'DEMO',
    disclaimer:
      'Gemini did not write this reply. Demonstration schedules only. Not live or officially verified.',
  }
}
