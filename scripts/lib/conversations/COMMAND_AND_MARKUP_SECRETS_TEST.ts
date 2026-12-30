import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_SENTINEL_VALUE as V } from './fixtures/REDACTION_SENTINEL_VALUE'
import { redactSensitiveText } from './redactSensitiveText'

for (const line of [
  'wp config set DB_PASSWORD {v}',
  "wp config set DB_PASSWORD '{v}' --raw",
  'npm config set _authToken {v}',
  'redis-cli CONFIG SET requirepass {v}',
  'wp config create --dbname=shop --dbpass={v} --dbhost=db1',
  'wp user create bob bob@example.invalid --user_pass={v}',
  "CREATE USER 'a'@'%' IDENTIFIED BY '{v}';",
  "ALTER USER a IDENTIFIED WITH mysql_native_password BY '{v}';",
  String.raw`mysql -e \"GRANT ALL ON a.* TO 'b' IDENTIFIED BY \"{v}\"\"`,
  "ALTER ROLE a WITH PASSWORD '{v}';",
  "create role a login password '{v}' valid until 'infinity';",
  "SET PASSWORD FOR 'a'@'%' = PASSWORD('{v}');",
  "SET PASSWORD FOR 'a'@'%' = '{v}';",
  '<user>admin12345</user><password>{v}</password>',
  '<oauth:client_secret>{v}</oauth:client_secret>',
])
  void test(`hides only the credential: ${line}`, () => {
    const text = line.replace('{v}', '[REDACTED:secret]')
    assert.deepEqual(redactSensitiveText(line.replace('{v}', V)), {
      text,
      redactions: 1,
    })
    assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
  })

for (const text of [
  'wp config set WP_CACHE_KEY_SALT shop1_',
  'wp config set DB_PASSWORD $DB_PASSWORD',
  'wp config set DB_PASSWORD to the new one',
  'wp config set WP_DEBUG true --raw',
  'wp config create --dbpass="$DB_PASSWORD"',
  'deploy --bypass=check12345',
  "IDENTIFIED BY '<password>'",
  "ALTER ROLE a WITH PASSWORD '${DB_PASSWORD}';",
  "ALTER ROLE a WITH PASSWORD 'op://Vault/Item/password';",
  'A user identified by email12345',
  '<password>${env.DB_PASSWORD}</password>',
  '<password>op://Vault/Item/password</password>',
  '<password></password>',
  '<key>CFBundleVersion2</key><string>build12345</string>',
  '<title>Reset12345 password</title>',
])
  void test(`no credential in: ${text}`, () => {
    assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
  })
