import { Worker } from 'node:worker_threads'
import { defaultConversationWorkerCount } from './defaultConversationWorkerCount'
import type { ConversationSegmentTasks } from './types/ConversationSegmentTasks'
import type { ConversationSegmentWorkerData } from './types/ConversationSegmentWorkerData'
import type { ConversationSegmentWorkerReply } from './types/ConversationSegmentWorkerReply'
import type { SpreadConversationSegmentsOptions } from './types/SpreadConversationSegmentsOptions'

/**
 * Run one task over every segment in worker threads and yield the results in
 * segment order, so a merge sees what a serial pass would have seen.
 *
 * At most twice as many segments as workers are dispatched ahead of the
 * consumer, which bounds the results held. Any failed segment or dead worker
 * throws at once: a caller never sees a partial pass as a whole one.
 */
export const spreadConversationSegments = async function* <
  Task extends keyof ConversationSegmentTasks,
>(
  options: SpreadConversationSegmentsOptions<Task>,
): AsyncGenerator<ConversationSegmentTasks[Task]['result'], void, void> {
  const total = options.segmentSha256.length
  const workerData: ConversationSegmentWorkerData = {
    task: options.task,
    context: options.context,
    segmentsDirectory: options.segmentsDirectory,
    generation: options.generation,
  }
  const failure = Promise.withResolvers<never>()
  failure.promise.catch(() => undefined)
  const workers = Array.from(
    {
      length: Math.min(
        options.workers ?? defaultConversationWorkerCount(),
        total,
      ),
    },
    () => {
      const worker = new Worker(
        new URL('conversationSegmentWorker.ts', import.meta.url),
        { workerData },
      )
      worker.on('error', failure.reject)
      worker.on('exit', (code) => {
        failure.reject(new Error(`segment worker exited with ${String(code)}`))
      })
      return worker
    },
  )
  const idle = [...workers]
  const waiting: ((worker: Worker) => void)[] = []
  const run = async (sha256: string) => {
    const worker =
      idle.pop() ??
      (await new Promise<Worker>((resolve) => {
        waiting.push(resolve)
      }))
    return new Promise<ConversationSegmentTasks[Task]['result']>((resolve) => {
      worker.once('message', (reply: ConversationSegmentWorkerReply) => {
        if (!reply.ok) {
          failure.reject(new Error(reply.message))
          return
        }
        resolve(reply.result as ConversationSegmentTasks[Task]['result'])
        const next = waiting.shift()
        if (next === undefined) idle.push(worker)
        else next(worker)
      })
      worker.postMessage(sha256)
    })
  }

  try {
    const ahead: Promise<ConversationSegmentTasks[Task]['result']>[] = []
    let dispatched = 0
    for (let done = 0; done < total; done++) {
      while (dispatched < total && ahead.length < workers.length * 2)
        ahead.push(run(options.segmentSha256[dispatched++] ?? ''))
      const result = await Promise.race([
        failure.promise,
        ahead.shift() ?? failure.promise,
      ])
      options.report?.(
        `${options.task}: segment ${String(done + 1)}/${String(total)}`,
      )
      yield result
    }
  } finally {
    await Promise.all(workers.map(async (worker) => worker.terminate()))
  }
}
