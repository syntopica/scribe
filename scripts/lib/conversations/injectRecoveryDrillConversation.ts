import { join } from 'node:path'
import { activateConversationArchiveGeneration } from './activateConversationArchiveGeneration'
import { CONVERSATION_BASE_GENERATION_ID } from './constants/CONVERSATION_BASE_GENERATION_ID'
import { createRecoveryDrillConversation } from './createRecoveryDrillConversation'
import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { publishConversationSegment } from './publishConversationSegment'
import { readConversationArchiveGeneration } from './readConversationArchiveGeneration'
import { sealStagedConversationGeneration } from './sealStagedConversationGeneration'
import { serializeConversationSegment } from './serializeConversationSegment'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { RecoveryDrillConversationOptions } from './types/RecoveryDrillConversationOptions'
import { withArchiveWriteLock } from './withArchiveWriteLock'

/**
 * Select a child of the current generation holding every fragment it holds
 * plus the synthetic target, and return its id.
 *
 * Sealed as a new generation rather than captured as a delta, so the original
 * generation is never written: activating it again is then an exact rollback
 * to the drill's baseline, not to a baseline plus the target.
 */
export const injectRecoveryDrillConversation = async (
  options: RecoveryDrillConversationOptions,
) =>
  withArchiveWriteLock(
    join(options.root, 'archive'),
    async () => {
      const { generation, segments } = await readConversationArchiveGeneration(
        options.root,
      )
      const sealed = await sealStagedConversationGeneration({
        root: options.root,
        createdAt: options.createdAt,
        parentGenerationId: generation.generationId,
        stage: async (stagedSegments) => {
          const target = await publishConversationSegment({
            segmentsDirectory: stagedSegments,
            text: serializeConversationSegment({
              fragments: [
                createRecoveryDrillConversation(
                  options.marker,
                  options.createdAt,
                ),
              ],
              generationId: CONVERSATION_BASE_GENERATION_ID,
              createdAt: options.createdAt,
            }),
          })
          const hashes = [target.sha256]
          for await (const { sha256 } of spreadConversationSegments({
            segmentsDirectory: segments,
            segmentSha256: await listConversationArchiveSegments(segments),
            generation,
            task: 'rewrite',
            context: {
              stagedSegments,
              createdAt: options.createdAt,
              planned: new Set<string>(),
            },
          }))
            if (sha256 !== undefined) hashes.push(sha256)
          return hashes
        },
      })
      await activateConversationArchiveGeneration({
        root: options.root,
        generationId: sealed.generationId,
        updatedAt: options.createdAt,
      })
      return sealed.generationId
    },
    options.migrationFrozen,
  )
