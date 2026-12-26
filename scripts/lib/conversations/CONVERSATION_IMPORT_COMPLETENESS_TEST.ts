import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { ConversationCaptureStore } from './ConversationCaptureStore'
import { createArchiveRecord } from './fixtures/createArchiveRecord'
import { importConversationExport } from './importConversationExport'
import { readConversationExport } from './readConversationExport'
import { writeConversationExport } from './writeConversationExport'
import { writeConversationExportFromStore } from './writeConversationExportFromStore'

void test('an import keeps what either side declared missing', async (context) => {
  const root = await mkdtemp(join(tmpdir(), 'import-completeness-'))
  context.after(async () => rm(root, { recursive: true, force: true }))
  const partial = join(root, 'partial.jsonl')
  const complete = join(root, 'complete.jsonl')
  const archive = join(root, 'archive.jsonl')
  const skipped = ['codex:sessions/huge.jsonl: file exceeds 64 MiB limit']
  const store = new ConversationCaptureStore(join(root, 'capture.sqlite'))
  try {
    store.mergeFragment(createArchiveRecord('a'))
    await writeConversationExportFromStore(store, partial, new Date(), skipped)
  } finally {
    store.close()
  }
  await writeConversationExport([createArchiveRecord('b')], complete)

  // First the incoming export is the incomplete side, then the archive is.
  for (const input of [partial, complete]) {
    await importConversationExport({ input, archive, apply: true })
    const { errors, manifest } = await readConversationExport(archive)
    assert.deepEqual(errors, [])
    assert.equal(manifest?.complete, false)
    assert.deepEqual(manifest.skipped, skipped)
  }
})
