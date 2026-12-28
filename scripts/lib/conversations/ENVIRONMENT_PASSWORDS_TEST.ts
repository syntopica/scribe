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

for (const text of [
  `PWD=${SECRET}`,
  `OLDPWD=${SECRET}`,
  'MYSQL_PWD=/srv/app2/data',
  'MYSQL_PWD=$DB_PASS',
  'DB_PASSWORD = config.env.DB_PASSWORD,',
  'PGPASSWORD=op://Vault/Item/password',
  // Kept on purpose: under eight characters, or an unquoted plain word.
  'MYSQL_PWD=kq7Zt9',
  'DB_PASSWORD=kettle',
  'PGPASSWORD=required',
])
  void test(`no password: ${text}`, () => {
    assert.equal(redactSensitiveText(text).text, text)
  })
