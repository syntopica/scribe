import assert from 'node:assert/strict'
import test from 'node:test'
import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { listRemovedSpanSecrets } from './listRemovedSpanSecrets'
import { redactConversationText } from './redactConversationText'

void test('a known value a pattern stops inside goes whole', () => {
  const [head, tail] = [
    ['vK7q', 'Zp2x'],
    ['Rt9w', 'Lm4s'],
  ].map((parts) => parts.join('')) as [string, string]
  // The head is known too: it is what the pattern itself removed.
  const known = createKnownSecretRedactor([`${head},${tail}`, head])
  for (const text of [
    `DB_PASSWORD=${head},${tail}`,
    `password=${head},${tail} host=a`,
    `it was ${head},${tail} then`,
    `password: "${head},${tail}" and ${head},${tail}`,
  ]) {
    const redacted = redactConversationText(text, known)
    assert.ok(!redacted.text.includes(head), text)
    assert.ok(!redacted.text.includes(tail), text)
    assert.equal(
      redactConversationText(redacted.text, known).text,
      redacted.text,
    )
  }
})

void test('two known values that overlap leave nothing between them', () => {
  const known = createKnownSecretRedactor(['alpha-one two', 'one two three'])
  assert.deepEqual(known('so alpha-one two three it is'), {
    text: 'so [REDACTED:secret] it is',
    redactions: 1,
    ranges: [{ start: 3, end: 22 }],
  })
})

void test('a known value inside a labelled one does not free the rest', () => {
  const [head, tail, first] = [
    ['vK7q', 'Zp2x'],
    ['Rt9w', 'Lm4s'],
    ['Hd3n', 'Bw8c'],
  ].map((parts) => parts.join('')) as [string, string, string]
  const known = createKnownSecretRedactor([`${head},${tail}`, first])
  const { text } = redactConversationText(
    `password=${head},${tail} token=${first}-${tail}x and ${first}`,
    known,
  )
  for (const value of [head, tail, first]) assert.ok(!text.includes(value))
  assert.match(text, /^password=.* token=.* and \[REDACTED:secret\]$/u)
})

void test('a random password with slashes is searched for, a path is not', () => {
  const chased = (text: string) =>
    listRemovedSpanSecrets({ kind: 'secret', text, before: 'password: "' })
      .length > 0
  for (const parts of [
    ['aB3', 'x9Q', 'Zk2m7Lp'],
    ['', 'p4W', 'x7Rt2Kq9'],
  ])
    assert.ok(chased(parts.join('/')), parts.join('/'))
  for (const path of [
    '~/certs/server1.pem',
    '[HOME]/Library/logs/run-v2/out/',
    'RETRY_LIMIT_SECONDS=9',
    '/etc/app9/keys.json',
    './key9.pem',
    '../key9.pem',
    'src/v2/Login9.tsx',
    'docs/2026/notes',
  ])
    assert.ok(!chased(path), path)
})

void test('a header keeps its spelling, so a known value beside it goes', () => {
  const [token, value] = [
    ['q8Zr2Lm5', 'Tx7Wp3Kd9'],
    ['vK7q', 'Zp2x'],
  ].map((parts) => parts.join('')) as [string, string]
  const known = createKnownSecretRedactor([value])
  for (const header of ['bearer ', 'BEARER  ', 'Bearer\t', 'Bearer '])
    assert.equal(
      redactConversationText(`${header}${token} and ${value}`, known).text,
      `${header}[REDACTED:token] and [REDACTED:secret]`,
    )
})

void test('a known value glued to a status word goes, inside a word it stays', () => {
  const value = ['Rt9w', 'Lm4s', 'Hd3n'].join('')
  const known = createKnownSecretRedactor([value])
  for (const before of ['set', '( set', String.raw`x\nset`, 'is present'])
    assert.equal(known(before + value).text, `${before}[REDACTED:secret]`)
  for (const before of ['reset', 'offset', 'book'])
    assert.equal(known(before + value).redactions, 0)
})
