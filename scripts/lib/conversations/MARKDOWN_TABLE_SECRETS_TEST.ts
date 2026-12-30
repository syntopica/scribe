import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_SENTINEL_VALUE as V } from './fixtures/REDACTION_SENTINEL_VALUE'
import { redactSensitiveText } from './redactSensitiveText'

// `{v}` is the credential; every other character has to stay.
for (const table of [
  '| Service | User | Password |\n| --- | --- | --- |\n| shop | admin12345 | {v} |\n| mail | info12345 | `{v}` |',
  '| Service | API token | Notes |\n|:--|:-:|--:|\n| shop | {v} | created 2026-12-01 by admin12345 |',
  'Service | Password\n--- | ---\nshop | {v}',
  '| Servicio | Contraseña |\n|---|---|\n| tienda | **{v}** |',
  '| Secret | Value |\n|---|---|\n| STRIPE_LIVE | {v} |',
  '| Field | Value |\n|---|---|\n| User | admin12345 |\n| Password | {v} |',
  '| Password | {v} |',
  String.raw`{"t":"| Site | Password |\r\n|---|---|\r\n| shop12345 | {v} |\r\n"}`,
  'Site | Password\n---|---\n| shop12345 | {v} |',
  '| Site | Password |\n|---|---|\nshop12345 | {v}',
  'Access: | Site | Password |\n|---|---|\n| shop12345 | {v} |',
  '12\t| Password | {v} |',
  '+| Password | {v} |',
  ' | Site | Password |\n |---|---|\n+| shop12345 | {v} |',
  '+| Site | Password |\n+|---|---|\n | shop12345 | {v} |',
  'a.md:1:| Site | Password |\na.md:2:|---|---|\na.md:3:| shop12345 | {v} |',
  '   12→| Password | {v} |',
  '> | Password | {v} |',
  '{"t":"| Password | {v} |"}',
  '| Site | Password | Notes |\n|---|---|---|\n| shop | {v} | - |\n| - | - | - |\n| mail | {v} | info12345 |',
  '| **API key** | `{v}` |',
  '| Password | {v} |\n|---|---|\n| User | admin12345 |',
  '    12\t| Site | Token |\n    13\t|---|---|\n    14\t| shop12345 | {v} |',
  '{"text":"Access:\\n| Site | Password |\\n|---|---|\\n| shop12345 | {v} |\\nDone"}',
  '| Site | Password |\r\n|---|---|\r\n| shop12345 | {v} |\r\n',
  '> | Site | Password |\n> |---|---|\n> | shop12345 | {v} |',
])
  void test(`hides only the credential: ${JSON.stringify(table)}`, () => {
    const { text } = redactSensitiveText(table.replaceAll('{v}', V))
    assert.equal(
      text.replaceAll(/`\{v\}`|\*\*\{v\}\*\*/gu, '{v}'),
      table.replaceAll(/`?\*{0,2}\{v\}\*{0,2}`?/gu, '[REDACTED:secret]'),
    )
    assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
  })

void test('a password in a code span may hold spaces and an escaped pipe', () => {
  const head = '| Site | Password |\n|---|---|\n| shop | '
  for (const value of [
    `\`one ${V} two\``,
    `\`one\\|${V}\``,
    '`kettleshelf`',
    '`kettleshelf` (old)',
    'Kettle!Shelf (old)',
    `op://Vault/Item/password ${V}`,
  ])
    assert.equal(
      redactSensitiveText(`${head}${value} |`).text,
      `${head}[REDACTED:secret] |`,
    )
})

for (const text of [
  '| Site | Password |\n|---|---|\n| shop | op://Vault/Item/password |',
  '| Site | Password |\n|---|---|\n| shop | `op://Invented Vault/Item 12345/password` |',
  '| Site | Password |\n|---|---|\n| shop | $DB_PASSWORD |\n| mail | <your-password> |\n| blog | |',
  '| Field | Password |\n|---|---|\n| shop | Required |\n| mail | read-only |\n| blog | rotated yesterday, see the vault |',
  '| Site | Password |\n|---|---|\n| shop | op://Invented Vault/Item 12345/password (new) |',
  '| Site | Password |\n|---|---|\n| shop | <ask the owner> |',
  '| Site | Password     |\n| ---- | ------------ |\n| shop | ************ |',
  '| Name | Token |\n|---|---|\n| shop | STRIPE_API_KEY_2 |\n| mail | process.env.API_KEY2 |',
  '| Model | Tokens |\n|---|---|\n| small | 128000 |',
  '| Key | Value |\n|---|---|\n| color | blue12345 |',
  '| Public key | aaaa1111aaaa |',
  'cat token | tool password12 | sort',
  'The password || aaaa1111aaaa',
])
  void test(`no credential in: ${JSON.stringify(text)}`, () => {
    assert.deepEqual(redactSensitiveText(text), { text, redactions: 0 })
  })
