import assert from 'node:assert/strict'
import test from 'node:test'
import { openSession } from '../services/conversation.js'
import { localPlannerReply } from '../services/localAssistant.js'

test('local planner answers a known journey without calling Gemini', () => {
  const reply = localPlannerReply('How can I travel from Colombo Fort to Kandy?')

  assert.equal(reply.toolUsed, true)
  assert.ok(reply.journeys.length > 0)
  assert.match(reply.reply, /Colombo Fort to Kandy/)
  assert.equal(reply.reply.includes('no matching RouteMate record'), false)
  assert.equal(reply.journeys.every((journey) => journey.dataStatus === 'DEMO'), true)
})

test('local planner understands Colombo as Colombo Fort', () => {
  const reply = localPlannerReply('How can I travel from Colombo to Kandy?')

  assert.equal(reply.toolUsed, true)
  assert.ok(reply.journeys.length > 0)
  assert.match(reply.reply, /Colombo Fort to Kandy/)
})

test('local planner retrieves a university record when Gemini is unavailable', () => {
  const reply = localPlannerReply('Where is the University of Peradeniya?')

  assert.equal(reply.toolUsed, false)
  assert.deepEqual(reply.journeys, [])
  assert.match(reply.reply, /University of Peradeniya/)
  assert.match(reply.reply, /not a timetable stop/)
  assert.equal(reply.reply.includes('no matching RouteMate record'), false)
})

test('a greeting is not treated as a missing database record', () => {
  const greeting = localPlannerReply('Hi')
  const thanks = localPlannerReply('Thank you')

  assert.equal(greeting.reply, 'Hello! Welcome to RouteMate. How can I help you today?')
  assert.match(thanks.reply, /welcome/)
  assert.equal(greeting.reply.includes('no matching RouteMate record'), false)
  assert.deepEqual(greeting.journeys, [])
})

test('follow-up places and train preference stay in the same conversation', () => {
  const session = openSession(null)
  const first = localPlannerReply('I want to travel from Colombo.', session)
  assert.match(first.reply, /Where would you like to travel/)

  const second = localPlannerReply('Kandy', session)
  assert.equal(second.toolUsed, true)
  assert.ok(second.journeys.length > 0)

  const third = localPlannerReply('By train', session)
  assert.ok(third.journeys.every((journey) => journey.legs[0].transportMode === 'train'))

  const duration = localPlannerReply('What about the duration?', session)
  assert.match(duration.reply, /minutes/)
})

test('South Eastern University is recognised and is not given a fake journey', () => {
  const reply = localPlannerReply('How can I reach South Eastern University from Colombo?')

  assert.equal(reply.toolUsed, false)
  assert.deepEqual(reply.journeys, [])
  assert.match(reply.reply, /South Eastern University/)
  assert.match(reply.reply, /not in the demonstration timetable|not a listed stop/)
  assert.equal(reply.reply.includes('no matching RouteMate record'), false)
})

test('there refers to the university already being discussed', () => {
  const session = openSession(null)
  localPlannerReply('Tell me about South Eastern University.', session)
  const reply = localPlannerReply('How can I reach there from Colombo?', session)

  assert.match(reply.reply, /South Eastern University/)
  assert.equal(reply.journeys.length, 0)
})

test('Peradeniya University matches the full university name', () => {
  const reply = localPlannerReply('Where is Peradeniya University?')
  assert.match(reply.reply, /University of Peradeniya/)
  assert.match(reply.reply, /not a timetable stop/)
})

test('a next-train question does not pretend to know a live timetable', () => {
  const reply = localPlannerReply('What time is the next train?')
  assert.match(reply.reply, /live timetable/)
  assert.equal(reply.journeys.length, 0)
  assert.equal(reply.reply.includes('no matching RouteMate record'), false)
})

test('a general explanation does not require a database record', () => {
  const reply = localPlannerReply('Explain public transportation.')
  assert.match(reply.reply, /buses and trains/)
  assert.equal(reply.reply.includes('no matching RouteMate record'), false)
})

test('a Sinhala greeting is answered in Sinhala', () => {
  const reply = localPlannerReply('Hi', null, 'si')
  assert.match(reply.reply, /RouteMate/)
  assert.equal(reply.reply.includes('Hello!'), false)
  assert.match(reply.reply, /ආයුබෝවන්/)
})

test('a Tamil-English trip request uses the two place names in order', () => {
  const reply = localPlannerReply('Colombo la irunthu Kandy poganum')

  assert.equal(reply.toolUsed, true)
  assert.match(reply.reply, /Colombo Fort to Kandy/)
})
