/**
 * Remembers the current trip across chat turns.
 * This is conversation context, not a timetable.
 */

import { randomUUID } from 'node:crypto'
import { findStopsMentionedInText } from './stopResolver.js'

const sessions = new Map()
const sessionOrder = []

function remember(session) {
  if (sessions.has(session.id)) return
  sessions.set(session.id, session)
  sessionOrder.push(session.id)
  while (sessionOrder.length > 100) {
    const oldest = sessionOrder.shift()
    sessions.delete(oldest)
  }
}

export function openSession(previousId) {
  if (previousId && sessions.has(previousId)) return sessions.get(previousId)
  const session = {
    id: previousId || `local-${randomUUID()}`,
    messages: [],
    origin: null,
    destination: null,
    mode: null,
    lastJourneys: [],
    focus: null,
  }
  remember(session)
  return session
}

export function publishSession(session, nextId) {
  if (!nextId || nextId === session.id) return session.id
  sessions.delete(session.id)
  const index = sessionOrder.indexOf(session.id)
  if (index >= 0) sessionOrder.splice(index, 1)
  session.id = nextId
  remember(session)
  return session.id
}

export function isEducationalQuestion(message) {
  return /\b(explain|difference between|what is a|how does a|public transportation)\b/i.test(
    String(message ?? ''),
  )
}

export function isScheduleQuestion(message) {
  return /\b(next train|next bus|what time|delayed|delay|tomorrow|live timetable|schedule)\b/i.test(
    String(message ?? ''),
  )
}

export function isGeneralConversation(message, session = null) {
  const text = String(message ?? '').trim()
  if (!text) return true
  if (isEducationalQuestion(text) && findStopsMentionedInText(text).length === 0) return true
  if (findStopsMentionedInText(text).length > 0) return false
  if (
    /\b(bus|buses|train|trains|university|campus|route|routes|schedule|journey|journeys|travel|travelling|traveling|trip|transport|station|reach|visit)\b/i.test(
      text,
    )
  ) {
    return false
  }
  if (/\b(pog|poga|pogalaam|poganum|irunthu|sollunga|eppadi|epadi|seusl)\b/i.test(text)) {
    return false
  }
  if (session && (session.origin || session.destination || session.lastJourneys?.length)) {
    if (/^(by train|by bus|train|bus)\b/i.test(text)) return false
    if (/\b(duration|how long|alternative|alternatives|that place|what about|transfer|transfers)\b/i.test(text)) {
      return false
    }
  }
  return true
}

function mentionedMode(message) {
  const train = /\btrains?\b/i.test(message)
  const bus = /\bbuses?\b/i.test(message)
  if (train && !bus) return 'train'
  if (bus && !train) return 'bus'
  if (train && bus) return 'both'
  return null
}

export function updateTravelSlots(message, session) {
  const last = session.messages[session.messages.length - 1]
  if (!last || last.role !== 'user' || last.text !== message) {
    session.messages.push({ role: 'user', text: message })
    if (session.messages.length > 8) session.messages.shift()
  }

  const mode = mentionedMode(message)
  if (mode) session.mode = mode

  const stops = findStopsMentionedInText(message)
  const informational = /\b(tell me about|suggest places|what can i explore|best places)\b/i.test(
    message,
  )
  if (informational && stops.length > 0 && !/\bfrom\b/i.test(message)) {
    const place = stops[stops.length - 1]
    session.focus = { type: 'place', name: place.name, stop: place }
    return session
  }
  const text = message.toLowerCase()
  const wantsOrigin = /\b(from|irunthu)\b/i.test(text)
  const wantsDestination = /\b(to|reach|visit|towards|pog|poga|pogalaam|poganum|ku|kku)\b/i.test(
    text,
  )

  if (stops.length >= 2) {
    session.origin = stops[0]
    session.destination = stops[1]
    return session
  }

  if (stops.length === 1) {
    const stop = stops[0]
    if (wantsOrigin && !wantsDestination) session.origin = stop
    else if (wantsDestination && !wantsOrigin) session.destination = stop
    else if (!session.origin) session.origin = stop
    else if (!session.destination) session.destination = stop
    else session.destination = stop
  }

  return session
}

export function conversationContext(session) {
  if (!session) return ''
  const lines = []
  if (session.origin) lines.push(`Origin already known: ${session.origin.name}`)
  if (session.destination) lines.push(`Destination already known: ${session.destination.name}`)
  if (session.mode) lines.push(`Preferred transport: ${session.mode}`)
  if (session.focus?.name) {
    lines.push(`The place or university being discussed: ${session.focus.name}. Words such as "there" refer to it.`)
  }
  const recent = session.messages
    .slice(-6)
    .map((item) => `${item.role}: ${item.text}`)
    .join('\n')
  if (recent) lines.push(`Recent conversation:\n${recent}`)
  return lines.join('\n')
}
