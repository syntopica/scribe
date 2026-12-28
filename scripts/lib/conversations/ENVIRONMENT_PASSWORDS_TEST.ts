import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_SENTINEL_VALUE as SECRET } from './fixtures/REDACTION_SENTINEL_VALUE'
import { redactSensitiveText } from './redactSensitiveText'

for (const name of ['MYSQL_PWD', 'PGPASSWORD', 'DB_PASSWORD'])
  for (const value of [SECRET, 'Kettle' + '!shelf', '20261' + '227'])
    void test(`${name} hides a ${String(value.length)}-character value`, () => {
      const { text } = redactSensitiveText(`export ${name}=${value} next`)
      assert.equal(text, `export ${name}=[REDACTED:secret] next`)
      assert.equal(redactSensitiveText(text).text, text)
    })

// The same names in the notations the named-value rule reads.
for (const name of ['MYSQL_PWD', 'PGPASSWORD', 'DB_PASSWORD'])
  for (const [before, value, after] of [
    [`${name}: `, SECRET, ''],
    [`  ${name}: "`, SECRET, '"'],
    [`{"${name}":"`, SECRET, '"}'],
    [`{\\"${name}\\":\\"`, SECRET, '\\"}'],
    [`'${name}' => '`, SECRET, "',"],
    [`${name}="`, `Kettle on ${SECRET}`, '"'],
    [`${name}="`, `/${SECRET}`, '"'],
  ] as const)
    void test(`hides the value of ${before}`, () => {
      const { text } = redactSensitiveText(`${before}${value}${after}`)
      assert.equal(text, `${before}[REDACTED:secret]${after}`)
    })

for (const text of [
  `PWD=${SECRET}`,
  `OLDPWD=${SECRET}`,
  'OLD_PWD=/srv/app2/data',
  'OLDPWD: /srv/app2/data',
  'PWD: "/srv/app2/data"',
  'MYSQL_PWD=$DB_PASS',
  'DB_PASSWORD = config.env.DB_PASSWORD,',
  'PGPASSWORD=op://Vault/Item/password',
  // Kept on purpose: under eight characters, or an unquoted plain word
  // with text after it.
  'MYSQL_PWD=kq7Zt9',
  'DB_PASSWORD=kettle',
  'PGPASSWORD=required next',
])
  void test(`no password: ${text}`, () => {
    assert.equal(redactSensitiveText(text).text, text)
  })
