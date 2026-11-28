import assert from 'node:assert/strict'
import test from 'node:test'
import { isGeneralConversation, openSession, updateTravelSlots } from '../services/conversation.js'

test('greetings and thanks are general conversation', () => {
  for (const message of ['Hi', 'How are you?', 'What is your name?', 'Thank you', 'Tell me about Sri Lanka']) {
    assert.equal(isGeneralConversation(message), true, message)
  }
})

test('travel requests are not general conversation', () => {
  assert.equal(isGeneralConversation('I want to go to Kandy'), false)
  assert.equal(isGeneralConversation('I want to travel somewhere'), false)
  assert.equal(isGeneralConversation('Ella ku eppadi pogalaam?'), false)
  assert.equal(isGeneralConversation('How can I reach SEUSL?'), false)
})

test('a later train question keeps the places already given', () => {
  const session = openSession('memory-test')
  updateTravelSlots('I want to travel from Colombo to Kandy.', session)
  assert.equal(session.origin.id, 'colombo-fort')
  assert.equal(session.destination.id, 'kandy')
  updateTravelSlots('By train', session)
  assert.equal(session.mode, 'train')
  assert.equal(session.origin.id, 'colombo-fort')
  assert.equal(isGeneralConversation('What about the duration?', session), false)
})
