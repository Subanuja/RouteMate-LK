import type { PlannedJourney } from '../types/transport'
import { postJson } from './api'

export type ChatRequest = {
  message: string
  previousInteractionId: string | null
}

export type ChatReply = {
  reply: string
  interactionId: string | null
  journeys: PlannedJourney[]
  toolUsed: boolean
  dataStatus: 'DEMO' | null
  disclaimer: string | null
}

type ChatResponse = {
  success: true
  data: ChatReply
}

export function sendChatMessage(request: ChatRequest): Promise<ChatReply> {
  return postJson<ChatResponse>('/api/chat', request).then((response) => response.data)
}
