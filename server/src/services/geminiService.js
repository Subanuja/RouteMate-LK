/**
 * Talks to Gemini and lets it request journeys from the local planner.
 * The API key stays in this process and is never returned to the browser.
 */

import { GoogleGenAI } from '@google/genai'
import { routeMateSystemInstruction } from '../config/aiInstructions.js'
import { executeSearchTransportJourneys } from './journeyTool.js'
import { conversationContext, isGeneralConversation } from './conversation.js'
import { formatRetrievedKnowledge, retrieveKnowledge } from './knowledgeBase.js'
import { localPlannerReply } from './localAssistant.js'
import { translateAssistantReply } from './replyLanguage.js'

export const MAX_TOOL_ROUNDS = 2
export const GEMINI_TIMEOUT_MS = 15000
const RETRY_DELAY_MS = 400
const DEFAULT_MODEL = 'gemini-3.8-flash'
const REGISTERED_TOOL = 'search_transport_journeys'

export class AssistantError extends Error {
  constructor(message, statusCode) {
    super(message)
    this.name = 'AssistantError'
    this.statusCode = statusCode
  }
}

const searchTool = {
  type: 'function',
  name: REGISTERED_TOOL,
  description:
    'Search available Sri Lankan demonstration bus and train journeys between two existing RouteMate LK transport stops. Use this function whenever a passenger needs specific journey options.',
  parameters: {
    type: 'object',
    properties: {
      originName: {
        type: 'string',
        description: "Passenger's starting location.",
      },
      destinationName: {
        type: 'string',
        description: "Passenger's destination.",
      },
      transportMode: {
        type: 'string',
        enum: ['bus', 'train', 'both'],
        description: 'bus, train, or both. Defaults to both.',
      },
      departureTime: {
        type: 'string',
        description: 'Optional departure time in HH:mm format.',
      },
      maxTransfers: {
        type: 'integer',
        description: 'Maximum transfers. Allowed values are 0 or 1. Defaults to 1.',
      },
      sortBy: {
        type: 'string',
        enum: ['FASTEST', 'FEWEST_TRANSFERS'],
        description: 'FASTEST or FEWEST_TRANSFERS. Defaults to FASTEST.',
      },
    },
    required: ['originName', 'destinationName'],
  },
}

export function readGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? ''
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL
  return { apiKey, model, configured: apiKey.length > 0 }
}

function redactSecrets(text) {
  let cleaned = String(text ?? '')
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (apiKey) cleaned = cleaned.split(apiKey).join('[redacted]')
  return cleaned.replace(/AIza[0-9A-Za-z_-]+/g, '[redacted]').replace(/AQ\.[0-9A-Za-z_-]+/g, '[redacted]')
}

function createClient(apiKey) {
  return new GoogleGenAI({ apiKey })
}

async function createInteraction(ai, request) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS)
  try {
    return await ai.interactions.create(request, {
      timeout_ms: GEMINI_TIMEOUT_MS,
      signal: controller.signal,
      maxRetries: 0,
      automatic_continuation: false,
    })
  } catch (error) {
    if (controller.signal.aborted || error?.name === 'AbortError') {
      const timeoutError = new Error('The AI request timed out.')
      timeoutError.name = 'TimeoutError'
      throw timeoutError
    }
    throw error
  } finally {
    clearTimeout(timer)
  }
}

function readArguments(step) {
  const raw = step?.arguments
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }
  if (raw && typeof raw === 'object') return raw
  return null
}

function functionCalls(interaction) {
  return (interaction?.steps ?? []).filter((step) => step?.type === 'function_call')
}

function providerStatus(error) {
  return Number(error?.status ?? error?.statusCode ?? error?.code ?? error?.error?.code)
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function shouldRetry(error) {
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') return false
  const status = providerStatus(error)
  if (status === 401 || status === 403) return false
  const message = String(error?.message || '')
  if (status === 429 || status === 503 || status === 504) return true
  return /quota|rate limit|high demand|unavailable|overloaded|fetch failed|network|enotfound|econnrefused|socket/i.test(
    message,
  )
}

async function createInteractionReliable(ai, request) {
  try {
    return await createInteraction(ai, request)
  } catch (error) {
    const status = providerStatus(error)
    const invalidPrevious =
      status === 400 && /previous_interaction|interaction/i.test(String(error?.message || ''))
    if (invalidPrevious && request.previous_interaction_id) {
      const retryRequest = { ...request }
      delete retryRequest.previous_interaction_id
      return await createInteraction(ai, retryRequest)
    }
    if (!shouldRetry(error)) throw error
    await wait(RETRY_DELAY_MS)
    return await createInteraction(ai, request)
  }
}

function instructionFor(language) {
  if (language === 'si') {
    return `${routeMateSystemInstruction}\n\nThe passenger selected Sinhala on the website. Write the entire reply in Sinhala.`
  }
  if (language === 'ta') {
    return `${routeMateSystemInstruction}\n\nThe passenger selected Tamil on the website. Write the entire reply in Tamil.`
  }
  return routeMateSystemInstruction
}

function withPlannerCards(message, result, language = 'en') {
  const localized = {
    ...result,
    disclaimer: result.disclaimer
      ? translateAssistantReply(result.disclaimer, language)
      : result.disclaimer,
  }
  if (localized.toolUsed) return localized
  const grounded = localPlannerReply(message, null, language)
  if (!grounded.toolUsed) return localized
  const note = grounded.journeys.length
    ? 'The journey cards below come from the demonstration planner. They are not a live timetable.'
    : 'The demonstration planner found no journey between those stops.'
  return {
    ...localized,
    reply: `${localized.reply}\n\n${translateAssistantReply(note, language)}`,
    journeys: grounded.journeys,
    toolUsed: true,
    dataStatus: 'DEMO',
    disclaimer: translateAssistantReply(
      'Demonstration schedules only. Not live or officially verified.',
      language,
    ),
  }
}

export function mapGeminiError(error) {
  if (error instanceof AssistantError) return error
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
    return new AssistantError('The AI request took too long. Please try again.', 504)
  }

  const status = providerStatus(error)
  const message = redactSecrets(error?.message || '')

  if (status === 429 || /quota|rate limit/i.test(message)) {
    return new AssistantError(
      'RouteMate AI is busy right now. Please wait a moment and try again.',
      429,
    )
  }
  if (status === 401 || status === 403 || /api key|permission denied|unauthenticated/i.test(message)) {
    return new AssistantError(
      'RouteMate AI is unavailable because the Gemini configuration was rejected.',
      503,
    )
  }
  if (/model/i.test(message) && /not found|unsupported|invalid|not available/i.test(message)) {
    return new AssistantError('The configured Gemini model is not available.', 503)
  }
  if (/timeout|timed out/i.test(message) || status === 504) {
    return new AssistantError('The AI request took too long. Please try again.', 504)
  }
  if (status === 503 || /high demand|unavailable|overloaded/i.test(message)) {
    return new AssistantError(
      'RouteMate AI is busy right now. Please wait a moment and try again.',
      503,
    )
  }
  if (/fetch failed|network|enotfound|econnrefused|socket/i.test(message)) {
    return new AssistantError('RouteMate could not reach the AI service. Please try again.', 503)
  }

  return new AssistantError('The AI service could not answer just now. Please try again.', 503)
}

function logProviderError(error) {
  const status = providerStatus(error) || error?.statusCode || 'unknown'
  console.error(`Gemini request failed (status ${status}).`)
}

export async function askRouteMate({
  message,
  previousInteractionId = null,
  client,
  session = null,
  language = 'en',
} = {}) {
  const config = readGeminiConfig()
  if (!config.configured) {
    throw new AssistantError(
      'Gemini is not configured. Add GEMINI_API_KEY to server/.env and restart the backend.',
      503,
    )
  }

  const ai = client ?? createClient(config.apiKey)
  const general = isGeneralConversation(message)
  const retrieved = general ? [] : retrieveKnowledge(message, 4)
  const retrievedText = formatRetrievedKnowledge(retrieved)
  const context = conversationContext(session)
  const parts = []
  if (context) parts.push(context)
  parts.push(`Passenger message:\n${message}`)
  if (retrievedText) {
    parts.push(
      `Retrieved RouteMate records. Use them only when they answer the question. They are demonstration data, not a live timetable.\n${retrievedText}`,
    )
  }
  let input = parts.join('\n\n')
  let previousId =
    previousInteractionId && !String(previousInteractionId).startsWith('local-')
      ? previousInteractionId
      : undefined
  let toolRounds = 0
  let toolUsed = false
  let journeys = []
  let interaction = null

  try {
    while (toolRounds <= MAX_TOOL_ROUNDS) {
      const request = {
        model: config.model,
        input,
        system_instruction: instructionFor(language),
        generation_config: {
          thinking_level: 'low',
          max_output_tokens: general ? 500 : 1200,
        },
      }
      if (!general) request.tools = [searchTool]
      if (previousId) request.previous_interaction_id = previousId

      interaction = await createInteractionReliable(ai, request)

      const calls = functionCalls(interaction)
      if (calls.length === 0 || toolRounds >= MAX_TOOL_ROUNDS) break

      const results = []
      for (const step of calls) {
        if (step.name !== REGISTERED_TOOL) {
          results.push({
            type: 'function_result',
            name: step.name,
            call_id: step.id,
            is_error: true,
            result: [
              {
                type: 'text',
                text: JSON.stringify({
                  success: false,
                  message: 'That function is not available.',
                }),
              },
            ],
          })
          continue
        }

        const parsed = readArguments(step)
        const executed = executeSearchTransportJourneys(parsed ?? {})
        toolUsed = true
        journeys = executed.journeys
        results.push({
          type: 'function_result',
          name: REGISTERED_TOOL,
          call_id: step.id,
          is_error: executed.toolPayload.success === false,
          result: [{ type: 'text', text: JSON.stringify(executed.toolPayload) }],
        })
      }

      toolRounds += 1
      input = results
      previousId = interaction.id
    }
  } catch (error) {
    logProviderError(error)
    throw mapGeminiError(error)
  }

  const reply = redactSecrets(interaction?.output_text || '').trim()
  if (!reply) {
    throw new AssistantError(
      'The assistant returned an empty response. Please try again.',
      503,
    )
  }

  if (!interaction?.id) {
    throw new AssistantError('The assistant did not return a conversation id.', 503)
  }

  const usedRecords = toolUsed || retrieved.length > 0
  return withPlannerCards(
    message,
    {
      reply,
      interactionId: interaction.id,
      journeys,
      toolUsed,
      dataStatus: usedRecords ? 'DEMO' : null,
      disclaimer: usedRecords
        ? 'RouteMate records are demonstration data, not a live timetable. General explanations may come from Gemini.'
        : null,
    },
    language,
  )
}
