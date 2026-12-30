/**
 * The fragment hash an entry line declares, read without parsing the line.
 *
 * The serializer writes `kind`, `conversationId` and `fragmentSha256` first, in
 * that order. A line in any other shape returns undefined, and the caller
 * parses it.
 */
export const readConversationSegmentLineSha256 = (line: string) =>
  /^\{"kind":"conversation-fragment","conversationId":"(?:[^"\\]|\\.)*","fragmentSha256":"([0-9a-f]{64})",/u.exec(
    line,
  )?.[1]
