import { addPlannedFragmentSecrets } from './addPlannedFragmentSecrets'
import { createFieldLeakScanner } from './createFieldLeakScanner'
import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { FragmentHashSegmentContext } from './types/FragmentHashSegmentContext'
import type { FragmentHashSegmentResult } from './types/FragmentHashSegmentResult'
import type { LeakScanSegmentResult } from './types/LeakScanSegmentResult'
import type { PlannedSecretsSegmentResult } from './types/PlannedSecretsSegmentResult'

/**
 * One segment's fragment hashes, or why the segment cannot be read, and what
 * the context asks to take from the same entries.
 */
export const createFragmentHashSegmentTask = ({
  secretsOf,
  leaksOf,
}: FragmentHashSegmentContext) => {
  const scan =
    leaksOf === undefined ? undefined : createFieldLeakScanner(leaksOf)
  return async (
    location: ConversationArchiveSegmentLocation,
  ): Promise<FragmentHashSegmentResult> => {
    const fragments: string[] = []
    const found: PlannedSecretsSegmentResult = { secrets: [], patterned: [] }
    const leaks: LeakScanSegmentResult = { containing: [], unredactable: [] }
    try {
      await forEachConversationArchiveSegmentEntry(location, (entry) => {
        fragments.push(entry.fragmentSha256)
        if (secretsOf !== undefined)
          addPlannedFragmentSecrets(found, entry, secretsOf)
        scan?.(entry, leaks)
      })
    } catch (error) {
      // A segment that fails at its end voids every entry it handed over.
      return {
        fragments: [],
        secrets: [],
        patterned: [],
        leaks: { containing: [], unredactable: [] },
        problem: error instanceof Error ? error.message : 'unreadable',
      }
    }
    return { ...found, fragments, leaks }
  }
}
