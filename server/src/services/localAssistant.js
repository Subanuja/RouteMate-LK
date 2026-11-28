/**
 * Continues a travel conversation when Gemini cannot reply.
 * It uses the journey engine and retrieved records. It does not invent times.
 */

import { transportStops } from '../data/transportStops.js'
import {
  isEducationalQuestion,
  isGeneralConversation,
  isScheduleQuestion,
  openSession,
  updateTravelSlots,
} from './conversation.js'
import { executeSearchTransportJourneys } from './journeyTool.js'
import { findUniversityFocus, retrieveKnowledge } from './knowledgeBase.js'
import { toEnglishQuery, translateAssistantReply } from './replyLanguage.js'

function describeJourney(journey, index) {
  const first = journey.legs[0]
  const last = journey.legs[journey.legs.length - 1]
  const kind = first.transportMode === 'bus' ? 'Bus' : 'Train'
  const minutes = journey.totalDurationMinutes
  const duration = Number.isFinite(minutes) ? `, about ${minutes} minutes` : ''
  return `${index + 1}. ${kind} ${first.serviceName}: departs ${first.departureTime}, arrives ${last.arrivalTime}${duration}.`
}

function naturalGeneralReply(message) {
  const text = message.trim().toLowerCase()
  if (/^(hi|hello|hey)\b/.test(text)) {
    return 'Hello! Welcome to RouteMate. How can I help you today?'
  }
  if (/how are you/.test(text)) {
    return "I'm doing great! Thanks for asking. Where would you like to travel today?"
  }
  if (/your name|who are you/.test(text)) {
    return "I'm RouteMate AI, your smart travel companion for exploring Sri Lanka."
  }
  if (/what can you do|how can you help|what do you do/.test(text)) {
    return 'I can help you discover bus and train routes, explore Sri Lankan universities, understand available transport options and plan your journeys.'
  }
  if (/thank/.test(text)) {
    return "You're very welcome! Have a wonderful day and safe travels!"
  }
  if (/public transportation/.test(text)) {
    return 'Public transportation means shared buses and trains that many people can use. I can compare demonstration journeys in RouteMate. I do not have a live timetable or live delay feed.'
  }
  if (/difference between/.test(text)) {
    return 'A bus usually runs on roads between bus stops. A train runs on a railway between stations. RouteMate can show either one when a demonstration journey exists. I do not invent extra routes.'
  }
  if (/railway station/.test(text)) {
    return 'A railway station is where passengers join or leave a train. RouteMate includes demonstration stations such as Colombo Fort, Kandy and Ella.'
  }
  if (/transfer/.test(text)) {
    return 'A transfer means you change from one bus or train to another. The demonstration planner allows one transfer, with at least 15 minutes to change.'
  }
  if (/bus and train|journey options/.test(text)) {
    return 'I can compare demonstration bus and train options after you name a starting place and a destination. Tell me both places and I will use the RouteMate journey results.'
  }
  if (/sri lanka|best places|places to visit/.test(text)) {
    return 'I can help you explore places already listed in RouteMate, including Ella, Kandy, Galle and Polonnaruwa. That is not an official ranking of attractions. Which place should we look at?'
  }
  return 'I am here to help you explore Sri Lanka. Tell me about a trip, a place, or a university, or just ask a question.'
}

function baseReply(session, extra) {
  return {
    reply: extra.reply,
    interactionId: session.id,
    journeys: extra.journeys ?? [],
    toolUsed: Boolean(extra.toolUsed),
    dataStatus: extra.journeys?.length ? 'DEMO' : null,
    disclaimer: extra.journeys?.length
      ? 'These times are demonstration data, not a live or official timetable.'
      : null,
  }
}

function universityReply(session, university) {
  const sameCity = university.connection.kind === 'same-city'
  const unavailable = sameCity
    ? `The demonstration timetable includes ${university.connection.listedStopName} in the same city. That stop is not the campus gate or a campus shuttle.`
    : university.connection.note
  if (!session.origin) {
    return `${university.name} is in ${university.city}. ${unavailable} If you tell me where you are starting, I can see whether a demonstration journey exists.`
  }
  if (!sameCity) {
    return `I recognise ${university.name} in ${university.city}. ${unavailable} I cannot offer a demonstration journey from ${session.origin.name} to the campus, because that place is not a listed stop.`
  }
  const listed = transportStops.find((stop) => stop.id === university.connection.listedStopId)
  if (!listed || listed.id === session.origin.id) {
    return `${university.name} is in ${university.city}. ${unavailable}`
  }
  session.destination = listed
  return null
}

export function localPlannerReply(message, session = null, language = 'en') {
  const result = buildLocalReply(toEnglishQuery(message), session ?? openSession(null))
  return {
    ...result,
    reply: translateAssistantReply(result.reply, language),
  }
}

function buildLocalReply(message, session) {
  updateTravelSlots(message, session)
  const namedUniversity = findUniversityFocus(message)
  const refersBack = /\b(there|that place|that university)\b/i.test(message)
  const university = namedUniversity || (refersBack && session.focus?.type === 'university' ? session.focus.record : null)
  if (namedUniversity) {
    session.focus = { type: 'university', name: namedUniversity.name, record: namedUniversity }
  }

  if (isScheduleQuestion(message) && !namedUniversity) {
    if (session.lastJourneys?.length) {
      const lines = session.lastJourneys.slice(0, 3).map(describeJourney).join('\n')
      return baseReply(session, {
        reply: `I cannot see a live timetable, so I cannot say which train is next or whether it is delayed. These are the demonstration times already found:\n\n${lines}`,
        journeys: session.lastJourneys,
        toolUsed: true,
      })
    }
    return baseReply(session, {
      reply: 'I do not have a live timetable, so I cannot say what time the next train leaves or whether a bus is delayed. Tell me a route, such as Colombo to Kandy, and I can show the demonstration times.',
    })
  }

  if (isGeneralConversation(message, session) || (isEducationalQuestion(message) && !namedUniversity && !session.origin)) {
    return baseReply(session, { reply: naturalGeneralReply(message) })
  }

  if (university) {
    const explained = universityReply(session, university)
    if (explained) return baseReply(session, { reply: explained })
    session.universityNote = `The journey uses ${session.destination.name}, the listed stop in that city. It is not a campus shuttle.`
  }

  if (/\b(duration|how long)\b/i.test(message) && session.lastJourneys?.length) {
    const fastest = session.lastJourneys[0]
    const from = session.origin?.name ?? 'the starting stop'
    const to = session.destination?.name ?? 'the destination'
    const minutes = fastest.totalDurationMinutes
    const timing = Number.isFinite(minutes)
      ? `The fastest demonstration option takes about ${minutes} minutes.`
      : 'A duration was not included for that option.'
    return baseReply(session, {
      reply: `${timing} That is for ${from} to ${to}. These times are demonstration data, not a live timetable.`,
      journeys: session.lastJourneys,
      toolUsed: true,
    })
  }

  if (!session.origin || !session.destination || session.origin.id === session.destination.id) {
    if (session.destination && !session.origin) {
      return baseReply(session, {
        reply: `Great! Where would you like to start before travelling to ${session.destination.name}?`,
      })
    }
    if (session.origin && !session.destination) {
      return baseReply(session, {
        reply: `Great! Where would you like to travel from ${session.origin.name}?`,
      })
    }
    const records = retrieveKnowledge(message, 3)
    if (records.length > 0) {
      return baseReply(session, {
        reply: `Here is what I found in RouteMate.\n\n${records.map((record) => record.text).join('\n\n')}\n\nIf you tell me where you are starting and where you want to go, I can look for a demonstration journey.`,
      })
    }
    const modeNote = session.mode ? ` I will look for ${session.mode} options.` : ''
    return baseReply(session, {
      reply: `Sure! I would be happy to help.${modeNote} Where are you travelling from, and where would you like to go?`,
    })
  }

  const executed = executeSearchTransportJourneys({
    originName: session.origin.name,
    destinationName: session.destination.name,
    transportMode: session.mode || 'both',
    departureTime: '00:00',
    maxTransfers: 1,
    sortBy: 'FASTEST',
  })
  const journeys = executed.journeys ?? []
  session.lastJourneys = journeys
  const modeLabel = session.mode === 'train' ? 'train' : session.mode === 'bus' ? 'bus' : 'bus and train'
  const summary = journeys.length
    ? journeys.slice(0, 3).map(describeJourney).join('\n')
    : 'I could not find a demonstration journey for that pair. You can try another combination, such as Colombo and Kandy.'

  return baseReply(session, {
    reply: `${session.universityNote ? `${session.universityNote}\n\n` : ''}Understood! I checked the available ${modeLabel} options from ${session.origin.name} to ${session.destination.name}.\n\n${summary}\n\nThese times are demonstration data, not a live timetable.`,
    journeys,
    toolUsed: true,
  })
}
