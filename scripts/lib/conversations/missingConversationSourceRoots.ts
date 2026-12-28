import { isAbsolute, join } from 'node:path'
import { inspectConversationPath } from './inspectConversationPath'
import { resolveSourceDefinitions } from './resolveSourceDefinitions'
import type { ConversationSource } from './types/ConversationSource'

/**
 * The asked-for sources that have nothing to read at any of their roots, as
 * skip entries. Only a selection counts: without one, a client that is not
 * installed is nobody's omission.
 */
export const missingConversationSourceRoots = async (
  home: string,
  selectedSources: ReadonlySet<ConversationSource>,
) => {
  const skipped: string[] = []
  for (const definition of resolveSourceDefinitions(process.env)) {
    if (!selectedSources.has(definition.id)) continue
    const inspected = await Promise.all(
      definition.roots.map(async (root) =>
        inspectConversationPath(isAbsolute(root) ? root : join(home, root)),
      ),
    )
    if (inspected.every((found) => found.kind === 'skip'))
      skipped.push(`${definition.id}: no folder or database to read`)
  }
  return skipped
}
