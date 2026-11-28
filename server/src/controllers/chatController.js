/**
 * Checks a chat request and returns Gemini's reply.
 * Journey planning stays in the existing engine.
 */

import { openSession, publishSession, updateTravelSlots } from '../services/conversation.js'
import { AssistantError, askRouteMate } from '../services/geminiService.js'
import { localPlannerReply } from '../services/localAssistant.js'
import { toEnglishQuery } from '../services/replyLanguage.js'

const MAX_MESSAGE_LENGTH = 1000

export function validateChatRequest(body) {
  if (body == null || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, message: 'The chat request is missing.' }
  }

  if (typeof body.message !== 'string') {
    return { ok: false, message: 'A message is required.' }
  }

  const message = body.message.trim()
  if (!message) return { ok: false, message: 'Enter a question before sending.' }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { ok: false, message: 'Please keep the question under 1000 characters.' }
  }

  const previous = body.previousInteractionId
  if (previous != null && previous !== '') {
    if (typeof previous !== 'string' || previous.length > 200 || /\s/.test(previous)) {
      return { ok: false, message: 'The conversation reference is not valid.' }
    }
  }

  const language = body.language === 'si' || body.language === 'ta' ? body.language : 'en'

  return {
    ok: true,
    value: {
      message,
      language,
      previousInteractionId: typeof previous === 'string' && previous ? previous : null,
    },
  }
}

export async function postChat(req, res) {
  const validation = validateChatRequest(req.body)
  if (!validation.ok) {
    return res.status(400).json({
      success: false,
      message: validation.message,
      errors: [validation.message],
    })
  }

  const session = openSession(validation.value.previousInteractionId)
  updateTravelSlots(toEnglishQuery(validation.value.message), session)

  try {
    const data = await askRouteMate({ ...validation.value, session })
    if (data.journeys?.length) session.lastJourneys = data.journeys
    session.messages.push({ role: 'assistant', text: data.reply })
    if (session.messages.length > 8) session.messages.shift()
    return res.json({
      success: true,
      data: { ...data, interactionId: publishSession(session, data.interactionId) },
    })
  } catch (error) {
    const failure =
      error instanceof AssistantError
        ? error
        : new AssistantError('The AI service could not answer just now. Please try again.', 503)

    const geminiUnavailable =
      failure.statusCode === 429 || failure.statusCode === 503 || failure.statusCode === 504
    const configurationProblem = /not configured|configuration was rejected/i.test(failure.message)
    if (geminiUnavailable && !configurationProblem) {
      const data = localPlannerReply(validation.value.message, session, validation.value.language)
      session.messages.push({ role: 'assistant', text: data.reply })
      if (session.messages.length > 8) session.messages.shift()
      return res.json({ success: true, data })
    }

    if (failure.statusCode >= 500) {
      console.error(`Chat request failed with status ${failure.statusCode}.`)
    }

    return res.status(failure.statusCode).json({
      success: false,
      message: failure.message,
      errors: [failure.message],
    })
  }
}
