import { listConversationArchiveSegments } from './listConversationArchiveSegments'
import { readConversationArchiveGenerationManifest } from './readConversationArchiveGenerationManifest'
import { spreadConversationSegments } from './spreadConversationSegments'
import type { ConversationPassSettings } from './types/ConversationPassSettings'

/**
 * Every fragment hash one generation holds, read through its barrier.
 *
 * Each segment is read as the generation would read it, so a segment from
 * another generation, a base segment the manifest does not name, or a missing
 * base segment becomes a named problem rather than a silently counted or
 * silently absent fragment.
 */
export const readConversationGenerationFragmentHashes = async (
  root: string,
  generationId: string,
  settings: ConversationPassSettings = {},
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
  let index = 0
  for await (const found of spreadConversationSegments({
    ...settings,
    segmentsDirectory: segments,
    segmentSha256: present,
    generation,
    task: 'fragmentHash',
    context: undefined,
  })) {
    const sha256 = present[index++] ?? ''
    if (found.problem === undefined)
      for (const hash of found.fragments) fragments.add(hash)
    else
      problems.push(
        `generation ${generationId}: segment ${sha256}: ${found.problem}`,
      )
  }
  return { fragments, problems }
}
