import { parentPort, workerData } from 'node:worker_threads'
import { CONVERSATION_SEGMENT_TASKS } from './constants/CONVERSATION_SEGMENT_TASKS'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { ConversationSegmentWorkerData } from './types/ConversationSegmentWorkerData'
import type { ConversationSegmentWorkerReply } from './types/ConversationSegmentWorkerReply'

/** Run the started thread's task on each segment name it is sent. */
export const serveConversationSegmentTask = () => {
  const data = workerData as ConversationSegmentWorkerData
  const create = CONVERSATION_SEGMENT_TASKS[data.task] as (
    context: unknown,
  ) => (location: ConversationArchiveSegmentLocation) => Promise<unknown>
  const run = create(data.context)

  parentPort?.on('message', (sha256: string) => {
    void run({
      segmentsDirectory: data.segmentsDirectory,
      generation: data.generation,
      sha256,
    }).then(
      (result) => {
        parentPort?.postMessage({
          ok: true,
          result,
        } satisfies ConversationSegmentWorkerReply)
      },
      (error: unknown) => {
        parentPort?.postMessage({
          ok: false,
          message:
            error instanceof Error ? error.message : 'segment task failed',
        } satisfies ConversationSegmentWorkerReply)
      },
    )
  })
}
