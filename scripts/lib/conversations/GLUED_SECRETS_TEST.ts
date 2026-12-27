import assert from 'node:assert/strict'
import test from 'node:test'
import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { createNeedleMatcher } from './createNeedleMatcher'
import { REDACTION_SENTINEL_VALUE as SECRET } from './fixtures/REDACTION_SENTINEL_VALUE'
import { redactSensitiveText } from './redactSensitiveText'

for (const before of [
  String.raw`first line\n`,
  String.raw`a\t`,
  'q=%20',
  'href=3D',
  String.raw`\x0a`,
  String.raw`\u000a`,
  '\u001B[31m',
  '\u001B[0m',
  'client -a',
  '-p',
])
  void test(`a known value is found after ${JSON.stringify(before)}`, () => {
    const text = `${before}${SECRET} end`
    assert.equal(createNeedleMatcher([SECRET])(text), true)
    assert.equal(
      createKnownSecretRedactor([SECRET])(text).text,
      `${before}[REDACTED:secret] end`,
    )
  })

for (const before of ['n', 'word', 'x-p', '--p', '20', 'm', 'mkdir-p'])
  void test(`a known value inside a longer word stays: ${before}`, () => {
    const text = `${before}${SECRET} end`
    assert.equal(createNeedleMatcher([SECRET])(text), false)
    assert.equal(createKnownSecretRedactor([SECRET])(text).text, text)
  })

for (const [head, tail] of [
  ['mysql -u root -p', ' shop'],
  ['mysqldump -uroot -p', ' shop > dump.sql'],
  ['docker exec db mariadb-dump -uroot -p', ' shop'],
  ['mysql -h db \\\n  -p', ' shop'],
  ['mysql -p"', '" shop'],
  ["ssh host 'mysql -uroot -p", "'"],
  [String.raw`{"command":"mysql -uroot -p\"`, String.raw`\" shop"}`],
  [String.raw`echo\nmysql -uroot -p`, String.raw`\necho`],
  ['sshpass -p ', ' ssh host'],
] as const)
  void test(`a password goes after ${JSON.stringify(head)}`, () => {
    for (const secret of [SECRET, 'local' + '_password']) {
      const { text } = redactSensitiveText(head + secret + tail)
      assert.equal(text, `${head}[REDACTED:secret]${tail}`)
      assert.equal(redactSensitiveText(text).text, text)
    }
  })

for (const text of [
  'mysql -u root -p shop_database',
  'mysql -p"$MYSQL_ROOT_PASSWORD" shop',
  'mysql -p$MYSQL_ROOT_PASSWORD shop',
  'docker run --name mysql -p3306:3306 image',
  'docker run --name mysql -p127.0.0.1:3306:3306 image',
  'mysql is up; mkdir -pvvvvvvvvvv',
  'the mysql-pod logs',
])
  void test(`no password: ${text}`, () => {
    assert.equal(redactSensitiveText(text).text, text)
  })
