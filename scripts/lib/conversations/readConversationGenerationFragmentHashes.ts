import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { ConversationPassSettings } from './types/ConversationPassSettings'
import type { FragmentHashSegmentContext } from './types/FragmentHashSegmentContext'
import type { LeakScanSegmentResult } from './types/LeakScanSegmentResult'

/**
 * Every fragment hash one generation holds, read through its barrier.
 *
 * Each segment is read as the generation would read it, so a segment from
 * another generation, a base segment the manifest does not name, or a missing
 * base segment becomes a named problem rather than a silently counted or
 * silently absent fragment.
 *
 * This is the costly read of a verification, so whatever else it needs from
 * every entry (`taking`) is taken here instead of in another pass. With a
 * problem, `secrets` and `leaks` cover only the segments that could be read.
 */
export const readConversationGenerationFragmentHashes = async (
  root: string,
  generationId: string,
  settings: ConversationPassSettings = {},
  taking: FragmentHashSegmentContext = {},
) => {
  const { generation, segments } =
    await readConversationArchiveGenerationManifest(root, generationId)
  const present = await listConversationArchiveSegments(segments)
  const fragments = new Set<string>()
  const problems = generation.baseSegmentSha256
    .filter((sha256) => !present.includes(sha256))
    .map(
      (sha256) =>
        `generation ${generationId}: base segment ${sha256} is missing`,
    )
  const secrets = new Set<string>()
  const patterned = new Map<string, readonly number[]>()
  const leaks: LeakScanSegmentResult = { containing: [], unredactable: [] }
  let index = 0
  for await (const found of spreadConversationSegments({
    ...settings,
    segmentsDirectory: segments,
    segmentSha256: present,
    generation,
    task: 'fragmentHash',
    context: taking,
  })) {
    const sha256 = present[index++] ?? ''
    for (const hash of found.fragments) fragments.add(hash)
    for (const secret of found.secrets) secrets.add(secret)
    for (const [sha256, events] of found.patterned)
      patterned.set(sha256, events)
    for (const leak of found.leaks.containing) leaks.containing.push(leak)
    for (const leak of found.leaks.unredactable) leaks.unredactable.push(leak)
    if (found.problem !== undefined)
      problems.push(
        `generation ${generationId}: segment ${sha256}: ${found.problem}`,
      )
  }
  return { fragments, secrets, patterned, leaks, problems }
}
