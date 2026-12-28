import { inspectConversationPath } from './inspectConversationPath'
import type { ConversationWalk } from './types/ConversationWalk'

export const walkConversationFiles = async (
  root: string,
  maximum = 50_000,
): Promise<ConversationWalk> => {
  const files: string[] = []
  const problems: ConversationWalk['problems'] = []
  const pending = [root]

  while (pending.length > 0 && files.length < maximum) {
    const current = pending.pop()
    if (current === undefined) break

    const inspected = await inspectConversationPath(current)
    if (inspected.kind === 'file') files.push(inspected.path)
    if (inspected.kind === 'directory')
      pending.push(...inspected.paths.toReversed())
    if (inspected.kind === 'unreadable')
      problems.push({ path: current, reason: 'cannot be read' })
  }

  if (pending.length > 0)
    problems.push({
      path: root,
      reason: `walk stopped at ${String(maximum)} files`,
    })

  return {
    files: files.toSorted((left, right) => left.localeCompare(right)),
    problems,
  }
}
