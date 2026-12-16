import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { ARCHIVE_CONTRACT_FIXTURE_ROOT } from './constants/ARCHIVE_CONTRACT_FIXTURE_ROOT'
import type { ConversationErasurePlan } from './types/ConversationErasurePlan'
import type { ConversationExportManifest } from './types/ConversationExportManifest'
import type { ConversationRecord } from './types/ConversationRecord'
import type { StoredConversationRecord } from './types/StoredConversationRecord'
import { writeArchiveContractFixture } from './writeArchiveContractFixture'
import { writeArchiveContractSliceFixture } from './writeArchiveContractSliceFixture'
import { writeErasedMaterializedContractFixture } from './writeErasedMaterializedContractFixture'
import { writeErasurePlanContractFixture } from './writeErasurePlanContractFixture'

void test('the committed contract export is what scribe writes today', async (context) => {
  const root = await fs.mkdtemp(join(tmpdir(), 'scribe-contract-'))
  context.after(async () => fs.rm(root, { recursive: true, force: true }))
  const output = join(root, 'export.jsonl')
  await writeArchiveContractFixture(output)

  // Atrium vendors this file. A difference here changes the wire format it
  // reads: regenerate with `pnpm contract:fixture`, then copy the export into
  // Atrium's `tests/fixtures/` in the same change.
  assert.equal(
    await fs.readFile(output, 'utf8'),
    await fs.readFile(
      join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'export.jsonl'),
      'utf8',
    ),
  )
  // `scribe export` is the v1 path Atrium ingests until cutover, so it keeps
  // the comma-joined string; only the v2 exports carry the array.
  const lines = (await fs.readFile(output, 'utf8')).trimEnd().split('\n')
  for (const line of lines.slice(1)) {
    const record = JSON.parse(line) as StoredConversationRecord
    assert.equal(typeof record.provenance.relativePath, 'string')
  }
})

void test('the committed pending slice is what scribe writes today', async (context) => {
  const root = await fs.mkdtemp(join(tmpdir(), 'scribe-contract-slice-'))
  context.after(async () => fs.rm(root, { recursive: true, force: true }))
  const output = join(root, 'pending-slice.jsonl')
  await writeArchiveContractSliceFixture(output)

  // Atrium vendors this file for its `ingest --partial` test. Regenerate with
  // `pnpm contract:fixture` and copy it into Atrium in the same change.
  const committed = await fs.readFile(
    join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'pending-slice.jsonl'),
    'utf8',
  )
  assert.equal(await fs.readFile(output, 'utf8'), committed)

  // A slice is an ordinary export holding a strict subset of the full one.
  const [header, ...lines] = committed.trimEnd().split('\n')
  const manifest = JSON.parse(header ?? '{}') as ConversationExportManifest
  assert.equal(manifest.kind, 'rocket-agents-conversation-export')
  // Atrium reads both fields from a slice's manifest. A store initialized
  // empty records no parent, so its lineage is empty rather than absent.
  assert.match(manifest.generationId ?? '', /^[0-9a-f]{64}$/)
  assert.deepEqual(manifest.generationLineage, [])
  const full = await fs.readFile(
    join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'export.jsonl'),
    'utf8',
  )
  const fullIds = full
    .trimEnd()
    .split('\n')
    .slice(1)
    .map((line) => (JSON.parse(line) as ConversationRecord).id)
  const sliceIds = lines.map(
    (line) => (JSON.parse(line) as ConversationRecord).id,
  )
  assert.equal(sliceIds.length, 1)
  // v2 records carry every source path as a sorted array of strings.
  for (const line of lines) {
    const { relativePath } = (JSON.parse(line) as ConversationRecord).provenance
    assert.equal(Array.isArray(relativePath), true)
    assert.equal(relativePath.length > 0, true)
    assert.deepEqual(
      relativePath,
      relativePath.toSorted((left, right) => left.localeCompare(right)),
    )
  }
  assert.equal(sliceIds.length < fullIds.length, true)
  assert.equal(
    sliceIds.every((id) => fullIds.includes(id)),
    true,
  )
})

void test('the committed erasure plan is what scribe writes today', async (context) => {
  const root = await fs.mkdtemp(join(tmpdir(), 'scribe-contract-plan-'))
  context.after(async () => fs.rm(root, { recursive: true, force: true }))
  const output = join(root, 'erasure-plan.json')
  await writeErasurePlanContractFixture(output)
  const committed = await fs.readFile(
    join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'erasure-plan.json'),
    'utf8',
  )
  assert.equal(await fs.readFile(output, 'utf8'), committed)

  // The fields `atrium erase --plan <file>` reads. Renaming one breaks Atrium.
  const plan = JSON.parse(committed) as ConversationErasurePlan
  assert.equal(plan.kind, 'rocket-agents-conversation-erasure-plan')
  assert.equal(Array.isArray(plan.conversationIds), true)
  assert.equal(
    plan.conversationIds.every((id) => typeof id === 'string'),
    true,
  )
  assert.deepEqual(
    plan.conversationIds,
    plan.conversations.map((entry) => entry.conversationId),
  )
  assert.match(plan.fromGenerationId, /^[0-9a-f]{64}$/)
  assert.match(plan.toGenerationId ?? '', /^[0-9a-f]{64}$/)
  assert.notEqual(plan.toGenerationId, plan.fromGenerationId)
})

void test('the committed post-erasure export names its generation and lineage', async (context) => {
  const root = await fs.mkdtemp(join(tmpdir(), 'scribe-contract-erased-'))
  context.after(async () => fs.rm(root, { recursive: true, force: true }))
  const output = join(root, 'materialized-after-erasure.jsonl')
  await writeErasedMaterializedContractFixture(output)
  const committed = await fs.readFile(
    join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'materialized-after-erasure.jsonl'),
    'utf8',
  )
  assert.equal(await fs.readFile(output, 'utf8'), committed)

  // Atrium accepts an erase only when the plan's toGenerationId is the
  // export's generationId or appears in its generationLineage (newest first).
  const plan = JSON.parse(
    await fs.readFile(
      join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'erasure-plan.json'),
      'utf8',
    ),
  ) as ConversationErasurePlan
  const [header, ...lines] = committed.trimEnd().split('\n')
  const manifest = JSON.parse(header ?? '{}') as ConversationExportManifest
  assert.equal(manifest.generationId, plan.toGenerationId)
  assert.deepEqual(manifest.generationLineage, [plan.fromGenerationId])
  const ids = lines.map((line) => (JSON.parse(line) as ConversationRecord).id)
  assert.equal(
    ids.some((id) => plan.conversationIds.includes(id)),
    false,
  )
})

void test('the committed export pins the tool-invocation line Atrium matches', async () => {
  // Atrium drops an assistant line that reads exactly `tool: <Name>`, alone or
  // closing the prose that announced the call, and with it the unmarked
  // `role: "user"` tool results archived before the `tool` role existed. The
  // literal is spelled out here, not imported, so that rewording the emitter
  // fails this test instead of silently readmitting those archived results.
  const committed = await fs.readFile(
    join(ARCHIVE_CONTRACT_FIXTURE_ROOT, 'export.jsonl'),
    'utf8',
  )
  const events = committed
    .trimEnd()
    .split('\n')
    .slice(1)
    .flatMap((line) => (JSON.parse(line) as ConversationRecord).events)
  assert.equal(
    events.some(
      (event) =>
        event.kind === 'message' &&
        event.role === 'assistant' &&
        event.text === 'Reading the deploy script.\ntool: Read',
    ),
    true,
  )
})
