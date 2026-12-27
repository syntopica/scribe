import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { activateConversationArchiveGeneration } from './activateConversationArchiveGeneration'
import { applyConversationArchiveErasure } from './applyConversationArchiveErasure'
import { ConversationArchiveState } from './ConversationArchiveState'
import { claudeCodeLine } from './fixtures/claudeCodeLine'
import { createConversationCaptureInstallation } from './fixtures/createConversationCaptureInstallation'
import { planConversationArchiveErasureFromRoot } from './planConversationArchiveErasureFromRoot'
import { readConversationArchiveGeneration } from './readConversationArchiveGeneration'
import { validateConversationSegment } from './validators/validateConversationSegment'

void test('reading an original again does not put back what a redaction removed', async (context) => {
  const { home, root, statePath, capture } =
    await createConversationCaptureInstallation(context)
  const word = ['kestrel', 'wing'].join('')
  const before = 'the word was '
  const directory = join(home, '.claude', 'projects', 'fixture')
  await fs.mkdir(directory, { recursive: true })
  const path = join(directory, 'session.jsonl')
  const first = claudeCodeLine(
    `${before}${word} all along`,
    '2026-08-31T00:00:00.000Z',
  )
  await fs.writeFile(path, `${first}\n`)
  const [segment] = (await capture('2026-09-01T09:00:00.000Z')).segments
  const old = await readConversationArchiveGeneration(root)
  const [entry] = validateConversationSegment(
    await fs.readFile(
      join(old.segments, `s_${segment?.sha256 ?? ''}.jsonl`),
      'utf8',
    ),
  ).entries
  assert.ok(entry)
  assert.ok(entry.record.title.includes(word))

  const plan = await planConversationArchiveErasureFromRoot({
    root,
    createdAt: '2026-09-01T10:00:00.000Z',
    reason: 'redaction',
    removeConversationIds: [entry.conversationId],
    chosenSecrets: [
      {
        fragmentSha256: entry.fragmentSha256,
        eventIndex: 0,
        start: before.length,
        length: word.length,
      },
    ],
  })
  const { generationId } = await applyConversationArchiveErasure({
    root,
    plan,
    createdAt: '2026-09-01T10:01:00.000Z',
  })
  await activateConversationArchiveGeneration({
    root,
    generationId,
    updatedAt: '2026-09-01T10:02:00.000Z',
  })

  const again = await capture('2026-09-01T11:00:00.000Z')
  assert.equal(again.metrics.fullyParsed, 1)
  const second = claudeCodeLine('and one more turn', '2026-08-31T00:01:00.000Z')
  await fs.appendFile(path, `${second}\n`)
  // A second file of the same session, read after the first was published.
  await fs.writeFile(join(directory, 'session-copy.jsonl'), `${first}\n`)
  await fs.writeFile(join(directory, 'tail-copy.jsonl'), `${first}\n`)
  await capture('2026-09-01T12:00:00.000Z', 1)

  const { segments } = await readConversationArchiveGeneration(root)
  for (const name of await fs.readdir(segments))
    assert.ok(
      !(await fs.readFile(join(segments, name), 'utf8')).includes(word),
      'the archive holds the word again',
    )
  const state = new ConversationArchiveState(statePath)
  const record = state.conversation(entry.conversationId)
  state.close()
  assert.deepEqual(
    record?.events.map((event) => event.text),
    [`${before}[REDACTED:secret] all along`, 'and one more turn'],
  )
  assert.equal(record.title, `${before}[REDACTED:secret] all along`)
})
