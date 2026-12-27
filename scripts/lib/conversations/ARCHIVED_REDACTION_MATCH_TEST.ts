import assert from 'node:assert/strict'
import test from 'node:test'
import { recordWithEvents } from './fixtures/recordWithEvents'
import { userMessageEvent } from './fixtures/userMessageEvent'
import { isRedactionOfText } from './isRedactionOfText'
import { keepArchivedRedactions } from './keepArchivedRedactions'

void test('an event other patterns gave another id keeps its archived redaction', () => {
  const archived = recordWithEvents([
    userMessageEvent(
      'old',
      'the word was [REDACTED:secret] all along',
      '2026-09-01T12:00:00.000Z',
    ),
    userMessageEvent('same', 'plain', '2026-09-01T12:00:01.000Z'),
  ])
  const { events } = keepArchivedRedactions(
    recordWithEvents([
      userMessageEvent(
        'new',
        'the word was kestrel all along',
        '2026-09-01T12:00:00.000Z',
      ),
      userMessageEvent('same', 'plain', '2026-09-01T12:00:01.000Z'),
    ]),
    archived,
  )
  assert.deepEqual(events, archived.events)
})

void test('an event is not taken for another redacted one', () => {
  const archived = recordWithEvents([
    userMessageEvent(
      'claimed',
      '[REDACTED:secret]',
      '2026-09-01T12:00:00.000Z',
    ),
    userMessageEvent(
      'old',
      'the word was [REDACTED:secret] all along',
      '2026-09-01T12:00:00.000Z',
    ),
    userMessageEvent('untimed', '[REDACTED:secret]'),
  ])
  const captured = recordWithEvents([
    userMessageEvent(
      'claimed',
      '[REDACTED:secret]',
      '2026-09-01T12:00:00.000Z',
    ),
    userMessageEvent(
      'other-text',
      'nothing to hide',
      '2026-09-01T12:00:00.000Z',
    ),
    userMessageEvent(
      'other-time',
      'the word was kestrel all along',
      '2026-09-01T12:00:01.000Z',
    ),
    userMessageEvent('no-time', 'any text at all'),
  ])
  assert.equal(keepArchivedRedactions(captured, archived), captured)
})

void test('an untimed event is recognized by the text around its markers', () => {
  const archived = recordWithEvents([
    userMessageEvent('old', 'the word was [REDACTED:secret] here'),
  ])
  assert.deepEqual(
    keepArchivedRedactions(
      recordWithEvents([userMessageEvent('new', 'the word was kestrel here')]),
      archived,
    ).events,
    archived.events,
  )
})

void test('a redacted text matches only what its literals line up with', () => {
  const marker = '[REDACTED:secret]'
  assert.ok(isRedactionOfText(`a ${marker} b ${marker} c`, 'a 1 b 2 c'))
  assert.ok(!isRedactionOfText(`a ${marker} b ${marker} c`, 'a 1 c'))
  assert.ok(!isRedactionOfText(`ab${marker}bc`, 'abc'))
  assert.ok(isRedactionOfText('plain', 'plain'))
  assert.ok(isRedactionOfText(`Bearer ${marker}`, `bearer ${marker}`))
})

void test('an event that is only a marker leaves the others to their own', () => {
  const time = '2026-09-01T12:00:00.000Z'
  const archived = recordWithEvents([
    userMessageEvent('old-marker', '[REDACTED:secret]', time),
    userMessageEvent('old-text', 'the word was [REDACTED:secret] here', time),
  ])
  assert.deepEqual(
    keepArchivedRedactions(
      recordWithEvents([
        userMessageEvent('new-text', 'the word was kestrel here', time),
        userMessageEvent('new-marker', 'kestrel', time),
      ]),
      archived,
    ).events,
    archived.events.toReversed(),
  )
})

void test('tool output archived as the user is recognized', () => {
  const archived = recordWithEvents([
    userMessageEvent('old', 'the word was [REDACTED:secret] here'),
  ])
  const [kept] = keepArchivedRedactions(
    recordWithEvents([
      { ...userMessageEvent('new', 'the word was kestrel here'), role: 'tool' },
    ]),
    archived,
  ).events
  assert.equal(kept?.text, archived.events[0]?.text)
})
