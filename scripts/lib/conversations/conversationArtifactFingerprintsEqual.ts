import type { ConversationArtifactFingerprint } from './types/ConversationArtifactFingerprint'

/**
 * Exact equality over every field that describes the file, with no tolerance.
 *
 * The device number is left out: macOS may number a volume anew at each boot,
 * and comparing it made the first capture after a reboot read every source
 * again. There is no other field where "close enough" is safe: a one-nanosecond
 * difference in ctime is a write, and a changed inode is a different file
 * wearing the same name.
 */
export const conversationArtifactFingerprintsEqual = (
  left: ConversationArtifactFingerprint | undefined,
  right: ConversationArtifactFingerprint | undefined,
) => {
  if (left === undefined || right === undefined) return false
  return (
    left.inode === right.inode &&
    left.size === right.size &&
    left.mtimeNs === right.mtimeNs &&
    left.ctimeNs === right.ctimeNs &&
    left.birthtimeNs === right.birthtimeNs &&
    left.sidecars.length === right.sidecars.length &&
    left.sidecars.every((sidecar, index) => {
      const other = right.sidecars[index]
      return (
        sidecar.name === other?.name &&
        sidecar.size === other.size &&
        sidecar.mtimeNs === other.mtimeNs
      )
    })
  )
}
