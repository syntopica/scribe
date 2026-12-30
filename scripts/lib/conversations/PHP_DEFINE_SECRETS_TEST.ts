import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_SENTINEL_VALUE as SECRET } from './fixtures/REDACTION_SENTINEL_VALUE'
import { WORDPRESS_PHRASE_VALUE as PHRASE } from './fixtures/WORDPRESS_PHRASE_VALUE'
import { redactSensitiveText } from './redactSensitiveText'

for (const name of [
  'DB_PASSWORD',
  'AUTH_KEY',
  'SECURE_AUTH_KEY',
  'LOGGED_IN_KEY',
  'NONCE_KEY',
  'AUTH_SALT',
  'SECURE_AUTH_SALT',
  'LOGGED_IN_SALT',
  'NONCE_SALT',
  'STRIPE_SECRET',
  'API_TOKEN',
])
  for (const quote of ["'", '"', String.raw`\"`, String.raw`\'`])
    void test(`a define of ${name} in ${quote} loses its value`, () => {
      for (const value of [SECRET, PHRASE])
        for (const [before, after] of [
          [`define(${quote}${name}${quote}, ${quote}`, `${quote});`],
          [`define( ${quote}${name}${quote},   ${quote}`, `${quote} );`],
          [`define(${quote}${name}${quote},${quote}`, `${quote}, false);`],
          // One line of escaped JSON, after an apostrophe in a comment.
          [
            String.raw`// Don't edit\ndefine(${quote}${name}${quote}, ${quote}`,
            String.raw`${quote});\ndefine('WP_DEBUG', true);`,
          ],
        ] as const) {
          const { text } = redactSensitiveText(before + value + after)
          assert.equal(text, `${before}[REDACTED:secret]${after}`)
          assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
        }
    })

void test('a short password in a define goes', () => {
  assert.equal(
    redactSensitiveText("define('DB_PASSWORD', 'root');").text,
    "define('DB_PASSWORD', '[REDACTED:secret]');",
  )
})

for (const [before, value, after] of [
  ["AUTH_SALT='", PHRASE, "'"],
  ['AUTH_SALT="', SECRET, '"'],
  ['AUTH_SALT=', SECRET, ''],
  ["'hash_salt' => '", SECRET, "',"],
] as const)
  void test(`hides the salt after ${before}`, () => {
    const { text } = redactSensitiveText(before + value + after)
    assert.equal(text, `${before}[REDACTED:secret]${after}`)
  })

for (const line of [
  "define('WP_CACHE_KEY_SALT', 'site12345.example:');",
  "define('WP_DEBUG', true);",
  "define('DB_NAME', 'shop12345');",
  "define('DB_PASSWORD', '');",
  "define('DB_PASSWORD', getenv('DB_PASSWORD'));",
  "define('DB_PASSWORD', $_ENV['DB_PASSWORD']);",
  "define('DB_PASSWORD', DB_PASS);",
  "define('AUTH_KEY', 'put your unique phrase here');",
  `fetchValue('AUTH_KEY', '${SECRET}')`,
  "'salt' => 'pepper12345',",
])
  void test(`no credential in: ${line}`, () => {
    assert.deepEqual(redactSensitiveText(line), { text: line, redactions: 0 })
  })
