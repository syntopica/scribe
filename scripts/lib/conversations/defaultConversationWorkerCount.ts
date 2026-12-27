import { availableParallelism } from 'node:os'

/** Worker threads an erasure uses unless told otherwise: few, the machine is shared. */
export const defaultConversationWorkerCount = () =>
  Math.min(4, Math.max(1, availableParallelism() - 2))
