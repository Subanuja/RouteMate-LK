import assert from 'node:assert/strict'
import test from 'node:test'
import { localPlannerReply } from '../services/localAssistant.js'

test('local planner answers a known journey without calling Gemini', () => {
  const reply = localPlannerReply('How can I travel from Colombo Fort to Kandy?')

  assert.equal(reply.toolUsed, true)
  assert.equal(reply.interactionId, null)
  assert.ok(reply.journeys.length > 0)
  assert.match(reply.reply, /local demonstration planner/)
  assert.match(reply.reply, /not Gemini/)
  assert.equal(reply.journeys.every((journey) => journey.dataStatus === 'DEMO'), true)
})

test('local planner does not invent a journey for a general question', () => {
  const reply = localPlannerReply('Hello, what can you help me with?')

  assert.equal(reply.toolUsed, false)
  assert.deepEqual(reply.journeys, [])
  assert.match(reply.reply, /Gemini could not answer/)
})
