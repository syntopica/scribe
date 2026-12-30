import assert from 'node:assert/strict'
import test from 'node:test'
import { countSharedRedactedText } from './countSharedRedactedText'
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

void test('an event that hides more in one place and less in another keeps the archived redaction', () => {
  const marker = '[REDACTED:secret]'
  const archived = recordWithEvents([
    userMessageEvent(
      'old',
      `the first word was \`${marker}\`, then came\na line with \`${marker}\`, or \`${marker}\` at its end`,
    ),
  ])
  const captured = recordWithEvents([
    userMessageEvent(
      'new',
      `the first word was ${marker}, then came\na line with ${marker} or \`kestrel\` at its end`,
    ),
  ])
  assert.deepEqual(
    keepArchivedRedactions(captured, archived).events,
    archived.events,
  )
})

void test('two redactions are of the same text only when their plain parts line up', () => {
  const marker = '[REDACTED:secret]'
  const long = 'x'.repeat(3000)
  assert.ok(
    countSharedRedactedText(
      `one ${marker} three four five`,
      `one two ${marker} four five`,
    ),
  )
  assert.ok(
    !countSharedRedactedText(
      `one ${marker} three four five`,
      `one two ${marker} other five`,
    ),
  )
  // One long line of JSON is compared by the breaks written in it.
  assert.ok(
    countSharedRedactedText(
      `${long}\\n| key | \`${marker}\` |\\n| key | ${marker} |\\n${long}`,
      `${long}\\n| key | ${marker} |\\n| key | kestrel |\\n${long}`,
    ),
  )
  // Only hides more, has other lines, or shares too little to tell.
  assert.ok(
    !countSharedRedactedText('one two three four', `one ${marker} four`),
  )
  assert.ok(
    !countSharedRedactedText(`one two three ${marker}`, 'one two three\nfour'),
  )
  assert.ok(!countSharedRedactedText(`one two ${marker}`, `${marker} three`))
  assert.ok(
    !countSharedRedactedText(
      `${long} a ${marker} b c`,
      `${long} a kestrel ${marker} d`,
    ),
  )
})

void test('a looser match does not take the event of an exact one', () => {
  const marker = '[REDACTED:secret]'
  const loose = `the first word was \`${marker}\` and then came ${marker} in the list`
  const exact = `the first word was ${marker} and then came ${marker} in the list`
  const shown = `the first word was ${marker} and then came kestrel in the list`
  const archived = recordWithEvents([
    userMessageEvent('loose', loose),
    userMessageEvent('exact', exact),
  ])
  const captured = recordWithEvents([userMessageEvent('new', shown)])
  assert.deepEqual(
    keepArchivedRedactions(captured, archived).events.map(({ id }) => id),
    ['exact'],
  )
})
