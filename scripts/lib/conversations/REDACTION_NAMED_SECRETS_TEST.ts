import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_NAMED_VALUE_CASES } from './fixtures/REDACTION_NAMED_VALUE_CASES'
import { REDACTION_SENTINEL_VALUE as V } from './fixtures/REDACTION_SENTINEL_VALUE'
import { REDACTION_STAYING_LINES } from './fixtures/REDACTION_STAYING_LINES'
import { REDACTION_WHOLE_VALUE_CASES } from './fixtures/REDACTION_WHOLE_VALUE_CASES'
import { redactSensitiveText } from './redactSensitiveText'

for (const [template, name] of REDACTION_NAMED_VALUE_CASES) {
  void test(`the value goes and its name stays: ${template}`, () => {
    const { text } = redactSensitiveText(template.replaceAll('{v}', V))
    assert.ok(!text.includes(V), text)
    assert.ok(text.includes(name), text)
    assert.ok(text.includes('[REDACTED:'), text)
    assert.equal(redactSensitiveText(text).text, text)
  })
}

for (const [template, parts] of REDACTION_WHOLE_VALUE_CASES) {
  void test(`the value goes whole: ${template}`, () => {
    const fill = (value: string) =>
      value.replaceAll('{v}', V).replaceAll('{w}', V.slice(3))
    const { text } = redactSensitiveText(fill(template))
    assert.ok(text.includes('[REDACTED:'), text)
    for (const part of parts) assert.ok(!text.includes(fill(part)), text)
    assert.equal(redactSensitiveText(text).text, text)
  })
}

for (const label of [
  'password: ',
  'db_password = ',
  'DB_PASSWORD=',
  'passwd: ',
]) {
  void test(`a variable name or path goes after a password word: ${label}`, () => {
    for (const value of [
      'CONTEXT7_API_KEY',
      '[HOME]/.ssh/id_ed25519',
      '~/certs/live/server1.pem',
      '/etc/ssl/private/server1.pem',
      'MY_PASSWORD_2',
    ]) {
      const { text } = redactSensitiveText(`${label}"${value}"`)
      assert.ok(!text.includes(value), text)
      assert.ok(text.includes('[REDACTED:secret]'), text)
    }
  })
}

for (const line of REDACTION_STAYING_LINES) {
  void test(`nothing to hide: ${line}`, () => {
    assert.deepEqual(redactSensitiveText(line), { text: line, redactions: 0 })
  })
}

for (const head of ['token=', 'tool --token ', 'curl -u user:']) {
  void test(`a very long value goes to its end: ${head}`, () => {
    const { text } = redactSensitiveText(`${head}${V.repeat(100)}TAIL9`)
    assert.ok(!text.includes('TAIL9') && !text.includes(V), text)
  })
}

void test('two passwords on one line keep both names', () => {
  const { text } = redactSensitiveText(`password: ${V};api_key : ${V}`)
  assert.ok(!text.includes(V), text)
  assert.ok(text.includes('api_key'), text)
})

void test('a hidden curl password is not hidden again', () => {
  const { text } = redactSensitiveText(`curl -u user:${V} https://a.invalid`)
  assert.ok(!text.includes(V), text)
  assert.ok(!text.includes('[REDACTED:['), text)
  assert.equal(redactSensitiveText(text).text, text)
})
