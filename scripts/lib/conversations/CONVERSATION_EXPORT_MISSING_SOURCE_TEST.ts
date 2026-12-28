import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { exportConversations } from './exportConversations'
import { createConversationScratchDirectory } from './fixtures/createConversationScratchDirectory'

void test('an export of a source that is not there is not complete', async (context) => {
  const home = await createConversationScratchDirectory(context, 'no-source-')
  const output = join(home, 'export.jsonl')
  const skipped = ['codex: no folder or database to read']

  const refused = await exportConversations(home, output, new Set(['codex']))
  assert.deepEqual(refused.report.skipped, skipped)
  assert.equal(refused.manifest, undefined)

  const partial = await exportConversations(
    home,
    output,
    new Set(['codex']),
    true,
  )
  assert.equal(partial.manifest?.complete, false)
  assert.deepEqual(partial.manifest.skipped, skipped)

  // Installed and empty is a complete answer, and so is no selection at all.
  await fs.mkdir(join(home, '.codex/sessions'), { recursive: true })
  for (const selection of [new Set(['codex'] as const), undefined]) {
    const complete = await exportConversations(home, output, selection)
    assert.equal(complete.report.ok, true)
    assert.equal(complete.manifest?.complete, undefined)
  }
})
