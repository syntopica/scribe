import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { captureConversationArtifacts } from './captureConversationArtifacts'
import { createConversationScratchDirectory } from './fixtures/createConversationScratchDirectory'
import { walkConversationFiles } from './walkConversationFiles'

void test('a walk that stops at its file limit says so', async (context) => {
  const root = await createConversationScratchDirectory(context, 'walk-limit-')
  for (const name of ['a', 'b', 'c'])
    await fs.writeFile(join(root, `${name}.jsonl`), '')

  const cut = await walkConversationFiles(root, 2)
  assert.equal(cut.files.length, 2)
  assert.deepEqual(cut.problems, [
    { path: root, reason: 'walk stopped at 2 files' },
  ])
  assert.deepEqual((await walkConversationFiles(root, 3)).problems, [])
})

void test(
  'a capture names a folder it cannot read',
  { skip: process.getuid?.() === 0 },
  async (context) => {
    const home = await createConversationScratchDirectory(context, 'walk-deny-')
    const folder = join(home, '.codex/sessions/locked')
    await fs.mkdir(folder, { recursive: true })
    await fs.chmod(folder, 0o000)

    const summary = await captureConversationArtifacts(
      home,
      new Set(['codex']),
      () => undefined,
    )

    assert.equal(summary.ok, false)
    assert.deepEqual(summary.skipped, [
      'codex:.codex/sessions/locked: cannot be read',
    ])
    assert.equal(summary.sources[0]?.skipped, 1)
  },
)
