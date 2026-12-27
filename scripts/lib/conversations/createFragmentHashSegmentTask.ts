import { forEachConversationArchiveSegmentEntry } from './forEachConversationArchiveSegmentEntry'
import type { ConversationArchiveSegmentLocation } from './types/ConversationArchiveSegmentLocation'
import type { FragmentHashSegmentResult } from './types/FragmentHashSegmentResult'

/** One segment's fragment hashes, or why the segment cannot be read. */
export const createFragmentHashSegmentTask =
  () =>
  async (
    location: ConversationArchiveSegmentLocation,
  ): Promise<FragmentHashSegmentResult> => {
    const fragments: string[] = []
    try {
      await forEachConversationArchiveSegmentEntry(location, (entry) => {
        fragments.push(entry.fragmentSha256)
      })
    } catch (error) {
      // A segment that fails at its end voids every entry it handed over.
      return {
        fragments: [],
        problem: error instanceof Error ? error.message : 'unreadable',
      }
    }
    return { fragments }
  }
