import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_SENTINEL_VALUE as SECRET } from './fixtures/REDACTION_SENTINEL_VALUE'
import { redactEnvironmentSecretAssignments } from './redactEnvironmentSecretAssignments'
import { redactSensitiveText } from './redactSensitiveText'

for (const prefix of [
  'MYSQL_PWD=',
  'PGPASSWORD=',
  'DB_PASSWORD=',
  'tool --password ',
  'tool --password=',
])
  void test(`${prefix} hides literals of lengths 1 through 64`, () => {
    for (let length = 1; length <= 64; length++)
      for (const value of [
        'q'.repeat(length),
        '8'.repeat(length),
        'q7'.repeat(32).slice(0, length),
      ]) {
        const { text } = redactSensitiveText(`${prefix}${value} next`)
        assert.equal(text, `${prefix}[REDACTED:secret] next`)
        assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
      }
  })

for (const [before, after] of [
  ['export MYSQL_PWD="', '" mysql'],
  ["PGPASSWORD = '", "' psql"],
  ['DB_PASSWORD=', ''],
  ['tool --password "', '" --force'],
  ["tool --password='", "'"],
] as const)
  void test(`hides a short literal after ${before}`, () => {
    const { text } = redactSensitiveText(`${before}q5yx7ab${after}`)
    assert.equal(text, `${before}[REDACTED:secret]${after}`)
  })

void test('password literals that resemble other fields stay protected', () => {
  for (const value of [
    'Q' + '5'.repeat(16),
    '1Password',
    ',',
    'option',
    'to',
    'q7[xyz',
    'q7(xyz',
    'q7[xyz]',
  ])
    for (const prefix of [
      'PGPASSWORD=',
      'tool --password ',
      'tool --password=',
    ])
      assert.equal(
        redactSensitiveText(prefix + value).text,
        prefix + '[REDACTED:secret]',
      )
})

for (const name of ['MYSQL_PWD', 'PGPASSWORD', 'DB_PASSWORD'])
  void test(`the environment reader handles ${name} outside named labels`, () => {
    const source = `-${name}=q next`
    const expected = `-${name}=[REDACTED:secret] next`
    assert.equal(redactEnvironmentSecretAssignments(source).text, expected)
    assert.equal(redactSensitiveText(source).text, expected)
  })

for (const name of ['MYSQL_PWD', 'PGPASSWORD', 'DB_PASSWORD'])
  for (const value of [SECRET, 'Kettle' + '!shelf', '20261' + '227'])
    void test(`${name} hides a ${String(value.length)}-character value`, () => {
      const { text } = redactSensitiveText(`export ${name}=${value} next`)
      assert.equal(text, `export ${name}=[REDACTED:secret] next`)
      assert.equal(redactSensitiveText(text).text, text)
    })

void test('a quoted password outside a named label goes whole', () => {
  for (const value of [
    'abc tail',
    ' abc tail',
    String.raw`abc \"inner\" tail`,
    '/abc tail',
  ]) {
    const source = `-PGPASSWORD="${value}" next`
    const expected = '-PGPASSWORD="[REDACTED:secret]" next'
    assert.equal(redactEnvironmentSecretAssignments(source).text, expected)
    assert.equal(redactSensitiveText(source).text, expected)
    assert.equal(redactSensitiveText(expected).text, expected)
  }
})

void test('a quoted password flag is read before generic assignments', () => {
  const source = `tool --password="${'q'.repeat(12)} tail" --next`
  assert.equal(
    redactSensitiveText(source).text,
    'tool --password="[REDACTED:secret]" --next',
  )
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
  `OLD_PWD=${SECRET}`,
  'OLDPWD: /srv/app2/data',
  'PWD: "/srv/app2/data"',
  'MYSQL_PWD=$DB_PASS',
  'DB_PASSWORD = config.env.DB_PASSWORD,',
  'PGPASSWORD=op://Vault/Item/password',
  '-PGPASSWORD="op://Sample Vault/Item/password"',
  '-PGPASSWORD="$DB_PASS"',
  ['PGPASSWORD', 'process.argv[3]'].join('='),
  'PGPASSWORD=getpass()',
  ['PGPASSWORD', "os.getenv('PGPASSWORD').strip()"].join('='),
  ['DB_PASSWORD', 'process.argv[3].trim()'].join('='),
  'PGPASSWORD=[REDACTED:token]',
  ['DB_PASSWORD', '[HOME]/vault'].join('='),
  ['PGPASSWORD', 'os.environ["DB_PASSWORD"]'].join('='),
  'MYSQL_PWD="${DB_PASS}"',
  'DB_PASSWORD=$(op read op://Vault/Item/password)',
  'DB_PASSWORD=<your-password>',
  'DB_PASSWORD=<your password>',
  'DB_PASSWORD={{ db_password }}',
  'DB_PASSWORD=',
  'DB_PASSWORD=********',
  'DB_PASSWORD=****',
  'tool --password="********"',
  "tool --password '$DB_PASS'",
  'tool --password=<password>',
  'tool --password --verbose',
  'tool --password-file secrets1.txt --password-stdin',
  'Pass the --password option to the command.',
  'The --password parameter is required.',
  'tool --password is required.',
  'Use --password to log in.',
  'Provide --password in the command.',
  'The password rotation policy changed.',
  'password: str',
  'API_KEY=q7',
])
  void test(`no password: ${text}`, () => {
    assert.equal(redactSensitiveText(text).text, text)
  })
