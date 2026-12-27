import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import test from 'node:test'
import { seedConversationSegmentArchive } from './fixtures/seedConversationSegmentArchive'
import { openConversationArchiveState } from './openConversationArchiveState'

void test('a state another process is writing is waited for, not refused', async (context) => {
  const archive = await seedConversationSegmentArchive(context)
  const holder = spawn(process.execPath, [
    '--input-type=module',
    '--eval',
    `import { DatabaseSync } from 'node:sqlite'
     const database = new DatabaseSync(process.argv[1])
     database.exec('BEGIN EXCLUSIVE')
     console.log('locked')
     setTimeout(() => { database.exec('COMMIT') }, 1000)`,
    archive.statePath,
  ])
  const ended = once(holder, 'exit')
  await once(holder.stdout, 'data')

  const { state } = await openConversationArchiveState({
    statePath: archive.statePath,
    generation: archive.generation,
    segmentsDirectory: archive.segments,
  })
  state.close()
  assert.deepEqual(await ended, [0, null])
})
