import { isAbsolute, join, relative } from 'node:path'
import { isSupportedSourceArtifact } from './isSupportedSourceArtifact'
import { storageKindForPath } from './storageKindForPath'
import type { ConversationArtifact } from './types/ConversationArtifact'
import type { ConversationDiscoveryProblem } from './types/ConversationDiscoveryProblem'
import type { ConversationSourceDefinition } from './types/ConversationSourceDefinition'
import { walkConversationFiles } from './walkConversationFiles'

export const discoverSourceDefinitionArtifacts = async (
  home: string,
  definition: ConversationSourceDefinition,
) => {
  const artifacts: ConversationArtifact[] = []
  const problems: ConversationDiscoveryProblem[] = []

  for (const configuredRoot of definition.roots) {
    const root = isAbsolute(configuredRoot)
      ? configuredRoot
      : join(home, configuredRoot)
    const walk = await walkConversationFiles(root)
    for (const problem of walk.problems)
      problems.push({
        source: definition.id,
        message: `${definition.id}:${relative(home, problem.path)}: ${problem.reason}`,
      })
    for (const path of walk.files) {
      const storage = storageKindForPath(path)
      if (
        storage === undefined ||
        !isSupportedSourceArtifact(definition, configuredRoot, storage)
      )
        continue

      const relativePath = relative(home, path)
      if (relativePath.startsWith('..') || isAbsolute(relativePath)) continue
      artifacts.push({ path, relativePath, source: definition.id, storage })
    }
  }
  return { artifacts, problems }
}
