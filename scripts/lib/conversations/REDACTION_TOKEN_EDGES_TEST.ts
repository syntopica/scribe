import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_LEFT_EDGES } from './fixtures/REDACTION_LEFT_EDGES'
import { VENDOR_TOKEN_SENTINELS } from './fixtures/VENDOR_TOKEN_SENTINELS'
import { redactSensitiveText } from './redactSensitiveText'

for (const [name, sample] of Object.entries(VENDOR_TOKEN_SENTINELS)) {
  void test(`a ${name} token is redacted after any left edge`, () => {
    for (const before of REDACTION_LEFT_EDGES) {
      for (const after of ['', '_', '_ here']) {
        const { text } = redactSensitiveText(before + sample + after)
        assert.ok(text.includes('[REDACTED:'), text)
        assert.ok(!text.includes(sample.slice(-12)), text)
        assert.ok(!text.includes('\0'), text)
        assert.equal(redactSensitiveText(text).text, text)
      }
    }
  })
}

void test('atrium tool names and long identifiers stay', () => {
  const text =
    'atrium_context atrium_remember ' +
    'atrium_context_is_built_from_the_records_of_one_ok ' +
    String.raw`_atrium_context_ \natrium_remember`
  assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
})

void test('an accented letter after a token stays', () => {
  const { text } = redactSensitiveText(
    `${VENDOR_TOKEN_SENTINELS['pypi'] ?? ''}ñ`,
  )
  assert.equal(text, '[REDACTED:token]ñ')
})

void test('a URL keeps its scheme and host', () => {
  for (const scheme of ['postgres', 'mysql', 'redis', 'smtp', 'mongodb+srv']) {
    const secret = 'pw' + 'x9Zq7Lm2Kd'
    assert.equal(
      redactSensitiveText(`${scheme}://admin:${secret}@db.invalid/app`).text,
      `${scheme}://[REDACTED:credentials]@db.invalid/app`,
    )
  }
})

void test('a Google secret glued to the words around it is redacted', () => {
  const google = VENDOR_TOKEN_SENTINELS['google-oauth-secret'] ?? ''
  const key = 'AI' + 'za' + 'aB3dE'.repeat(7)
  const { text } = redactSensitiveText(`secret${google} ${key}NEXT_NAME`)
  assert.equal(text, 'secret[REDACTED:token] [REDACTED:token]NEXT_NAME')
})
