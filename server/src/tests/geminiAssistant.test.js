import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { validateChatRequest } from '../controllers/chatController.js'
import { AssistantError, askRouteMate } from '../services/geminiService.js'

const originalKey = process.env.GEMINI_API_KEY
const originalModel = process.env.GEMINI_MODEL

afterEach(() => {
  if (originalKey == null) delete process.env.GEMINI_API_KEY
  else process.env.GEMINI_API_KEY = originalKey
  if (originalModel == null) delete process.env.GEMINI_MODEL
  else process.env.GEMINI_MODEL = originalModel
})

function useTestKey(value = 'unit-test-key-value') {
  process.env.GEMINI_API_KEY = value
  process.env.GEMINI_MODEL = 'gemini-3.8-flash'
}

function fakeClient(handler) {
  const calls = []
  return {
    calls,
    interactions: {
      create: async (params) => {
        calls.push(params)
        return handler(params, calls.length)
      },
    },
  }
}

function functionCall(id, args) {
  return {
    id,
    output_text: '',
    steps: [
      {
        type: 'function_call',
        id,
        name: 'search_transport_journeys',
        arguments: args,
      },
    ],
  }
}

describe('Gemini assistant', () => {
  it('TEST 1 – reports a configuration error when the API key is missing', async () => {
    delete process.env.GEMINI_API_KEY
    const client = fakeClient(() => {
      throw new Error('The client should not be called.')
    })

    await assert.rejects(
      () => askRouteMate({ message: 'Hello', client }),
      (error) => {
        assert.ok(error instanceof AssistantError)
        assert.equal(error.statusCode, 503)
        assert.match(error.message, /server\/\.env/)
        assert.equal(client.calls.length, 0)
        return true
      },
    )
  })

  it('TEST 2 – returns a general conversation reply without using the journey tool', async () => {
    useTestKey()
    const client = fakeClient(() => ({
      id: 'general-1',
      output_text: 'I can help you compare demonstration bus and train journeys.',
      steps: [{ type: 'model_output' }],
    }))

    const result = await askRouteMate({ message: 'Hello', client })
    assert.equal(result.toolUsed, false)
    assert.deepEqual(result.journeys, [])
    assert.equal(result.interactionId, 'general-1')
    assert.match(result.reply, /demonstration bus and train/)
    assert.equal(client.calls[0].system_instruction.includes('RouteMate AI'), true)
    assert.equal(client.calls[0].model, 'gemini-3.8-flash')
  })

  it('TEST 3 – detects a function call and sends the tool result back', async () => {
    useTestKey()
    const client = fakeClient((params, count) => {
      if (count === 1) {
        return functionCall('call-1', {
          originName: 'Colombo Fort',
          destinationName: 'Kandy',
        })
      }
      assert.equal(params.previous_interaction_id, 'call-1')
      assert.equal(params.input[0].type, 'function_result')
      assert.equal(params.input[0].name, 'search_transport_journeys')
      return {
        id: 'reply-1',
        output_text: 'Here are the demonstration options.',
        steps: [],
      }
    })

    const result = await askRouteMate({ message: 'How can I travel?', client })
    assert.equal(client.calls.length, 2)
    assert.equal(result.toolUsed, true)
    assert.equal(result.interactionId, 'reply-1')
  })

  it('TEST 4 – search_transport_journeys uses the existing journey engine', async () => {
    useTestKey()
    let toolResult = null
    const client = fakeClient((params, count) => {
      if (count === 1) {
        return functionCall('call-kandy', {
          originName: 'Colombo Fort',
          destinationName: 'Kandy',
          transportMode: 'train',
          departureTime: '06:00',
        })
      }
      toolResult = JSON.parse(params.input[0].result[0].text)
      return { id: 'explained', output_text: 'Train options are ready.', steps: [] }
    })

    const result = await askRouteMate({
      message: 'Find a train from Colombo Fort to Kandy.',
      client,
    })

    assert.equal(toolResult.success, true)
    assert.equal(toolResult.origin.id, 'colombo-fort')
    assert.equal(toolResult.destination.id, 'kandy')
    assert.ok(toolResult.journeys.length >= 2)
    assert.ok(toolResult.journeys.every((journey) => journey.legs[0].transportMode === 'train'))
    assert.equal(typeof toolResult.journeys[0].totalDurationMinutes, 'number')
    assert.equal(result.journeys.length, toolResult.journeys.length)
    assert.equal(result.dataStatus, 'DEMO')
  })

  it('TEST 5 – unknown locations are returned to the model instead of invented stops', async () => {
    useTestKey()
    let toolResult = null
    const client = fakeClient((params, count) => {
      if (count === 1) {
        return functionCall('call-missing', {
          originName: 'Colombo Fort',
          destinationName: 'Atlantis',
        })
      }
      toolResult = JSON.parse(params.input[0].result[0].text)
      return {
        id: 'missing-reply',
        output_text: 'Atlantis is not in the demonstration dataset.',
        steps: [],
      }
    })

    const result = await askRouteMate({ message: 'Go to Atlantis', client })
    assert.equal(toolResult.success, false)
    assert.equal(toolResult.message, 'Location not found')
    assert.ok(toolResult.availableLocations.includes('Colombo Fort'))
    assert.equal(result.journeys.length, 0)
  })

  it('TEST 6 – a no-route result is passed through without a made-up service', async () => {
    useTestKey()
    let toolResult = null
    const client = fakeClient((params, count) => {
      if (count === 1) {
        return functionCall('call-empty', {
          originName: 'Batticaloa',
          destinationName: 'Galle',
          departureTime: '06:00',
        })
      }
      toolResult = JSON.parse(params.input[0].result[0].text)
      return {
        id: 'empty-reply',
        output_text: 'No matching demonstration route was found.',
        steps: [],
      }
    })

    const result = await askRouteMate({ message: 'Batticaloa to Galle', client })
    assert.equal(toolResult.success, true)
    assert.deepEqual(toolResult.journeys, [])
    assert.match(toolResult.message, /No demonstration journey/)
    assert.equal(result.reply, 'No matching demonstration route was found.')
  })

  it('TEST 7 – previousInteractionId is sent on the next turn', async () => {
    useTestKey()
    const client = fakeClient(() => ({
      id: 'turn-2',
      output_text: 'The earlier options had no transfer.',
      steps: [],
    }))

    await askRouteMate({
      message: 'Can you explain the transfer information?',
      previousInteractionId: 'turn-1',
      client,
    })

    assert.equal(client.calls[0].previous_interaction_id, 'turn-1')
  })

  it('TEST 8 – the tool loop stops after two rounds', async () => {
    useTestKey()
    let toolExecutions = 0
    const client = fakeClient((params) => {
      if (Array.isArray(params.input)) toolExecutions += 1
      return functionCall(`loop-${toolExecutions}`, {
        originName: 'Colombo Fort',
        destinationName: 'Kandy',
      })
    })

    await assert.rejects(() => askRouteMate({ message: 'Keep searching', client }))
    assert.equal(toolExecutions, 2)
    assert.equal(client.calls.length, 3)
  })

  it('TEST 9 – invalid chat requests are rejected', () => {
    assert.equal(validateChatRequest({}).ok, false)
    assert.equal(validateChatRequest({ message: '   ' }).ok, false)
    assert.equal(validateChatRequest({ message: 'a'.repeat(1001) }).ok, false)
    assert.equal(
      validateChatRequest({ message: 'Hello', previousInteractionId: 'bad id' }).ok,
      false,
    )
    const valid = validateChatRequest({
      message: '  Hello  ',
      previousInteractionId: null,
    })
    assert.equal(valid.ok, true)
    assert.equal(valid.value.message, 'Hello')
    assert.equal(valid.value.previousInteractionId, null)
  })

  it('TEST 10 – provider errors become safe responses', async () => {
    useTestKey('unit-test-key-value')
    const client = fakeClient(() => {
      const error = new Error('quota exceeded for unit-test-key-value')
      error.status = 429
      throw error
    })

    await assert.rejects(
      () => askRouteMate({ message: 'Hello', client }),
      (error) => {
        assert.equal(error.statusCode, 429)
        assert.equal(error.message.includes('unit-test-key-value'), false)
        assert.match(error.message, /wait a moment/)
        return true
      },
    )
  })

  it('retries a busy Gemini response once', async () => {
    useTestKey()
    let attempts = 0
    const client = fakeClient(() => {
      attempts += 1
      if (attempts === 1) {
        const error = new Error('overloaded')
        error.status = 503
        throw error
      }
      return { id: 'recovered', output_text: 'Recovered reply.', steps: [] }
    })

    const result = await askRouteMate({ message: 'Hello', client })
    assert.equal(attempts, 2)
    assert.equal(result.interactionId, 'recovered')
    assert.equal(result.reply, 'Recovered reply.')
  })

  it('adds demonstration journey cards when Gemini skips the journey tool', async () => {
    useTestKey()
    const client = fakeClient(() => ({
      id: 'skipped-tool',
      output_text: 'You can take a morning service.',
      steps: [],
    }))

    const result = await askRouteMate({
      message: 'How can I travel from Colombo to Kandy?',
      client,
    })

    assert.equal(client.calls.length, 1)
    assert.equal(result.toolUsed, true)
    assert.ok(result.journeys.length > 0)
    assert.match(result.reply, /You can take a morning service/)
    assert.match(result.reply, /demonstration planner/)
    assert.equal(result.journeys.every((journey) => journey.dataStatus === 'DEMO'), true)
  })

  it('TEST 11 – the API key is removed from the assistant reply', async () => {
    useTestKey('unit-test-key-value')
    const client = fakeClient(() => ({
      id: 'redacted-1',
      output_text: 'The key is unit-test-key-value and should not be shown.',
      steps: [],
    }))

    const result = await askRouteMate({ message: 'What is configured?', client })
    const serialized = JSON.stringify(result)
    assert.equal(serialized.includes('unit-test-key-value'), false)
    assert.match(result.reply, /\[redacted\]/)
  })
})
