import assert from 'node:assert/strict'
import test from 'node:test'
import { createConversationFragment } from './fixtures/createConversationFragment'
import { redactFragmentsInArchive } from './fixtures/redactFragmentsInArchive'
import { hashConversationFragment } from './hashConversationFragment'
import { listRedactedSecrets } from './listRedactedSecrets'
import { listRemovedSpans } from './listRemovedSpans'
import { redactSensitiveText } from './redactSensitiveText'

void test('a removed value that is a secret anywhere is searched for', () => {
  // Assembled so that no scanner reads the fixtures as credentials.
  const OPAQUE = ['q7Rk2', 'Zp9Wd4', 'Lx8Tn3', 'Vb6'].join('')
  const SYMBOLS = [';Kd', 'P;7Q!R~4mztw'].join('')
  const LABELLED = ['fixture', 'secret', '123'].join('-')
  const SHORT = ['kestrel', '7Q'].join('')
  const DIGITLESS = ['mn!K', 'p@Tr'].join('')
  const MODEL_LIKE = ['claude', 'Kestrel77'].join('-')
  const PUNCTUATED = ['fj4', 'q:w#8', 'x'].join('')
  const ID = ['0f8fad5b', 'd9cb', '469f', 'a165', '70867728950e'].join('-')
  const NAME_LIKE = ['correct', 'horse', 'battery', 'v2'].join('-')
  const FILE_LIKE = ['kestrel_7', 'py'].join('.')
  const KEY_LINE = 'MIIEowIBAAKCAQEA7synthetic0key1body2line3'
  const KEY = ['PRIVATE', 'KEY-----'].join(' ')
  for (const [text, secret] of [
    [`login password="${LABELLED}" ok`, LABELLED],
    [`Contraseña: \`${SYMBOLS}\``, SYMBOLS],
    [`db postgresql://postgres:${OPAQUE}@db.invalid/app`, OPAQUE],
    ['clone https://alice:supersecret123@host/repo', 'supersecret123'],
    [`push https://${OPAQUE}@host/repo`, OPAQUE],
    [`token Bearer ${OPAQUE} kept`, OPAQUE],
    [`key: '${OPAQUE}'`, OPAQUE],
    [`api_token: '${ID}'`, ID],
    [`curl -u admin:${SHORT} https://host.invalid`, SHORT],
    [`Contraseña MySQL: ${SHORT}`, SHORT],
    [`ATOKENS_PASSWORD=${SHORT}`, SHORT],
    [`CF_API_TOKENS=${SHORT}`, SHORT],
    [`secret key: "${SHORT}"`, SHORT],
    [`password: "${DIGITLESS}"`, DIGITLESS],
    [`password: "${MODEL_LIKE}"`, MODEL_LIKE],
    [`password: "${NAME_LIKE}"`, NAME_LIKE],
    [`password: "${FILE_LIKE}"`, FILE_LIKE],
    [`api key and password: "${NAME_LIKE}"`, NAME_LIKE],
    [`key db postgresql://app:${NAME_LIKE}@db.invalid/app`, NAME_LIKE],
    [`export MYSQL_PWD=${NAME_LIKE}`, NAME_LIKE],
    [`db postgresql://app:${PUNCTUATED}@db.invalid/app`, PUNCTUATED],
    [`-----BEGIN RSA ${KEY}\n${KEY_LINE}\n-----END RSA ${KEY}`, KEY_LINE],
    [`"-----BEGIN RSA ${KEY}\\n${KEY_LINE}\\n-----END RSA ${KEY}"`, KEY_LINE],
  ] as const)
    assert.deepEqual(
      listRedactedSecrets(text, redactSensitiveText(text).text),
      [secret],
      text,
    )
})

void test('a removed value every conversation repeats is not', () => {
  for (const [before, value] of [
    ["key: '", ['PROJ', '1234567'].join('-')],
    ["key: '", 'harness@2.14.0'],
    ["key: '", ['0f8fad5b', 'd9cb', '469f', 'a165', '70867728950e'].join('-')],
    ['"cacheKey": "', ['PROJ', '1234567'].join('-')],
    ['messageSecret: ', 'Uint8Array'],
    ['token: ', 'HMAC-SHA256'],
    ['tokens: ', ['claude', 'sonnet', '5'].join('-')],
    ['tokens: ', ['GPT', '4o', 'mini'].join('-')],
    ['tokens: ', ['claude', '3', '5', 'haiku', '20241022'].join('-')],
    ['Password: ', 'Incorrecta'],
    ['password: ', '**Obligatorio'],
    ['  Clave: ', '2026-12-27-some-page-1a'],
    ['  --password ', ['--default-character-set', 'utf8mb4'].join('=')],
    ['Clave: ', 'exports/2026-10-20/part1'],
    ['Clave: ', 'B12345678'],
    ['| `API_TOKEN` | `', 'cf_r2b.py'],
    ["SALT = '", 'sample-data-key-v1'],
  ] as const)
    assert.deepEqual(
      listRedactedSecrets(`${before}${value}`, `${before}[REDACTED:secret]`),
      [],
      value,
    )
})

void test('no piece of a removed path or message id is searched for', () => {
  const folder = '9q3f0000gn7x1c5v2b8'
  for (const [kind, span] of [
    ['secret', `/var/folders/zz/${folder}/T/run`],
    ['credentials', `host/${folder}?mail=a`],
    ['credentials', 'id2:<user-12'],
  ] as const)
    assert.ok(
      listRedactedSecrets(`key: ${span}`, `key: [REDACTED:${kind}]`).every(
        (secret) => !secret.startsWith(folder),
      ),
      span,
    )
})

void test('the name of the password manager is not a password', () => {
  for (const text of [
    'passwords in 1Password',
    'password: 1Password',
    'password: `1Password`',
  ])
    assert.equal(redactSensitiveText(text).text, text)
})

void test('a removed span keeps its kind and the label before it', () => {
  const value = ['fixture', 'secret', '123'].join('-')
  assert.deepEqual(
    listRemovedSpans(
      `user a, password="${value}" and x://ab@host`,
      'user a, password=[REDACTED:secret] and x://[REDACTED:credentials]@host',
    ),
    [
      {
        kind: 'secret',
        text: value,
        before: 'user a, password=',
      },
      {
        kind: 'credentials',
        text: 'ab',
        before: `user a, password="${value}" and x://`,
      },
    ],
  )
})

void test('a redaction leaves copies of a value that is no secret, and passes verify', async (context) => {
  const withText = (id: string, text: string) => {
    const base = createConversationFragment({ id, events: 1 })
    return { ...base, events: base.events.map((event) => ({ ...event, text })) }
  }
  const value = ['hunter', '22x'].join('')
  const issueKey = ['PROJ', '1234567'].join('-')
  const labelled = withText('l', `jira key: '${issueKey}' password=${value}`)
  const issue = withText('i', `see ${issueKey} for the plan`)
  const password = withText('p', `it was ${value}`)
  const { plan, verified } = await redactFragmentsInArchive(
    context,
    [labelled, issue, password],
    ['l', 'i', 'p'],
  )
  assert.deepEqual(
    new Set(plan.conversations.flatMap((entry) => entry.removedFragmentSha256)),
    new Set([labelled, password].map(hashConversationFragment)),
  )
  assert.equal(verified.ok, true, JSON.stringify(verified))
})
