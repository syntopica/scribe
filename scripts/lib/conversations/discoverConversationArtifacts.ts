import { discoverSourceDefinitionArtifacts } from './discoverSourceDefinitionArtifacts'
import { resolveSourceDefinitions } from './resolveSourceDefinitions'
import type { ConversationArtifact } from './types/ConversationArtifact'
import type { ConversationDiscoveryProblem } from './types/ConversationDiscoveryProblem'
import type { ConversationSource } from './types/ConversationSource'

export const discoverConversationArtifacts = async (
  home: string,
  selectedSources?: ReadonlySet<ConversationSource>,
) => {
  const artifacts: ConversationArtifact[] = []
  const problems: ConversationDiscoveryProblem[] = []

  for (const definition of resolveSourceDefinitions(process.env)) {
    if (selectedSources !== undefined && !selectedSources.has(definition.id))
      continue

    const found = await discoverSourceDefinitionArtifacts(home, definition)
    artifacts.push(...found.artifacts)
    problems.push(...found.problems)
  }

  const unique = new Map<string, ConversationArtifact>()
  for (const artifact of artifacts)
    unique.set(`${artifact.source}:${artifact.path}`, artifact)
  return {
    artifacts: [...unique.values()].toSorted((left, right) =>
      left.path.localeCompare(right.path),
    ),
    problems,
  }
}
