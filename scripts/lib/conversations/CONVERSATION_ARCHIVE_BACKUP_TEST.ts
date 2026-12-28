import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { basename, join } from 'node:path'
import test from 'node:test'
import { conversationArchiveBackupPrefix } from './conversationArchiveBackupPrefix'
import { createArchiveRecord } from './fixtures/createArchiveRecord'
import { createConversationScratchDirectory } from './fixtures/createConversationScratchDirectory'
import { importConversationExport } from './importConversationExport'
import { writeConversationExport } from './writeConversationExport'

void test('a successful apply keeps one backup and prunes the older ones', async (context) => {
  const root = await createConversationScratchDirectory(
    context,
    'conversation-archive-backup-',
  )
  const archive = join(root, 'archive.jsonl')
  const input = join(root, 'input.jsonl')
  await writeConversationExport([createArchiveRecord('a')], archive)
  await writeConversationExport([createArchiveRecord('b')], input)

  // Two stale generations from earlier runs, and three neighbours that carry
  // a similar name and must survive: another archive's backup, a live
  // writer's temporary file, and a copy someone named by hand.
  const stale = [
    join(root, 'archive.jsonl.backup-2026-09-04T12-36-00-000Z'),
    join(root, 'archive.jsonl.backup-2026-09-04T13-20-00-000Z'),
  ]
  const neighbours = [
    join(root, 'other.jsonl.backup-2026-09-04T13-20-00-000Z'),
    join(root, `archive.jsonl.tmp-${String(process.ppid)}`),
    join(root, 'archive.jsonl.backup-recovered.jsonl'),
  ]
  for (const path of [...stale, ...neighbours]) await fs.writeFile(path, '')

  const first = await importConversationExport({
    input,
    archive,
    apply: true,
    now: new Date('2026-09-09T10:00:00Z'),
  })
  assert.equal(first.ok, true)
  assert.equal(first.added, 1)
  assert.notEqual(first.backup, undefined)
  assert.deepEqual(first.prunedBackups, stale)
  for (const path of stale) await assert.rejects(fs.access(path))
  for (const path of neighbours) await fs.access(path)
  await fs.access(first.backup ?? '')

  // The same input again changes nothing, so the backup of what came before
  // the first import stays.
  const again = await importConversationExport({
    input,
    archive,
    apply: true,
    now: new Date('2026-09-09T10:02:00Z'),
  })
  assert.equal(again.ok, true)
  assert.equal(again.backup, undefined)
  assert.equal(again.prunedBackups, undefined)
  await fs.access(first.backup ?? '')

  await writeConversationExport([createArchiveRecord('c')], input)
  const second = await importConversationExport({
    input,
    archive,
    apply: true,
    now: new Date('2026-09-09T10:05:00Z'),
  })
  assert.equal(second.ok, true)
  assert.deepEqual(second.prunedBackups, [first.backup])
  await assert.rejects(fs.access(first.backup ?? ''))
  await fs.access(second.backup ?? '')
  const backups = (await fs.readdir(root)).filter((name) =>
    name.startsWith('archive.jsonl.backup-'),
  )
  assert.deepEqual(
    backups.toSorted((a, b) => a.localeCompare(b)),
    [basename(second.backup ?? ''), 'archive.jsonl.backup-recovered.jsonl'],
  )
})

void test('a dry run and a first apply prune nothing', async (context) => {
  const root = await createConversationScratchDirectory(
    context,
    'conversation-archive-backup-first-',
  )
  const archive = join(root, 'archive.jsonl')
  const input = join(root, 'input.jsonl')
  await writeConversationExport([createArchiveRecord('a')], input)
  const stray = join(root, 'archive.jsonl.backup-2026-09-04T12-36-00-000Z')
  await fs.writeFile(stray, '')

  const dryRun = await importConversationExport({
    input,
    archive,
    apply: false,
  })
  assert.equal(dryRun.prunedBackups, undefined)
  await fs.access(stray)

  // No archive existed, so nothing was backed up and the stray copy is not
  // this run's to judge.
  const first = await importConversationExport({ input, archive, apply: true })
  assert.equal(first.backup, undefined)
  assert.equal(first.prunedBackups, undefined)
  await fs.access(stray)
})

void test('a backup directory receives the backup and the prune, and unrelated files stay', async (context) => {
  const root = await createConversationScratchDirectory(
    context,
    'conversation-archive-backup-dir-',
  )
  const archive = join(root, 'archive.jsonl')
  const input = join(root, 'input.jsonl')
  const backupDirectory = join(root, 'elsewhere', 'backups')
  await writeConversationExport([createArchiveRecord('a')], archive)
  await writeConversationExport([createArchiveRecord('b')], input)

  const beside = join(root, 'archive.jsonl.backup-2026-09-04T12-36-00-000Z')
  await fs.writeFile(beside, '')
  await fs.mkdir(backupDirectory, { recursive: true })
  const prefix = conversationArchiveBackupPrefix(archive, backupDirectory)
  const stale = `${prefix}2026-09-04T13-20-00-000Z`
  const unrelated = [
    join(backupDirectory, 'notes.txt'),
    join(backupDirectory, 'archive.jsonl.backup-recovered.jsonl'),
    join(backupDirectory, 'other.jsonl.backup-2026-09-04T13-20-00-000Z'),
  ]
  for (const path of [stale, ...unrelated]) await fs.writeFile(path, '')

  const result = await importConversationExport({
    input,
    archive,
    apply: true,
    now: new Date('2026-09-09T10:00:00Z'),
    backupDirectory,
  })
  assert.equal(result.ok, true)
  assert.equal(result.backup, `${prefix}2026-09-09T10-00-00-000Z`)
  // An archive of the same name elsewhere has its own backups there.
  assert.notEqual(
    conversationArchiveBackupPrefix(
      join(root, 'second', 'archive.jsonl'),
      backupDirectory,
    ),
    prefix,
  )
  assert.deepEqual(result.prunedBackups, [stale])
  await fs.access(result.backup ?? '')
  await assert.rejects(fs.access(stale))
  for (const path of [beside, ...unrelated]) await fs.access(path)
})

void test('a missing backup directory is created', async (context) => {
  const root = await createConversationScratchDirectory(
    context,
    'conversation-archive-backup-dir-new-',
  )
  const archive = join(root, 'archive.jsonl')
  const input = join(root, 'input.jsonl')
  const backupDirectory = join(root, 'a', 'b')
  await writeConversationExport([createArchiveRecord('a')], archive)
  await writeConversationExport([createArchiveRecord('b')], input)
  const result = await importConversationExport({
    input,
    archive,
    apply: true,
    backupDirectory,
  })
  assert.equal(result.ok, true)
  assert.deepEqual(await fs.readdir(backupDirectory), [
    basename(result.backup ?? ''),
  ])
})
