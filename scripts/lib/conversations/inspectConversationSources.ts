import { discoverConversationArtifacts } from './discoverConversationArtifacts'
import { sourceStatusesFromArtifacts } from './sourceStatusesFromArtifacts'
import type { ConversationSource } from './types/ConversationSource'

export const inspectConversationSources = async (
  home: string,
  selectedSources?: ReadonlySet<ConversationSource>,
) => {
  const { artifacts, problems } = await discoverConversationArtifacts(
    home,
    selectedSources,
  )
  const statuses = sourceStatusesFromArtifacts(artifacts).filter(
    (status) =>
      selectedSources === undefined || selectedSources.has(status.source),
  )
  for (const problem of problems) {
    const status = statuses.find((entry) => entry.source === problem.source)
    if (status !== undefined) status.skipped++
  }
  return {
    artifacts,
    statuses,
    skipped: problems.map((problem) => problem.message),
  }
}
