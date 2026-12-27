import { hashConversationFragment } from '../hashConversationFragment'
import { createConversationFragment } from './createConversationFragment'

/** A plain word under a password label, its bare copy, and where it stands. */
export const createChosenSecretFixture = () => {
  const word = ['kestrel', 'wing'].join('')
  const before = 'password: "'
  const [labelled, bare] = [
    { id: 'l', text: `${before}${word}" for the panel` },
    { id: 'b', text: `it was ${word} all along` },
  ].map(({ id, text }) => {
    const base = createConversationFragment({ id, events: 1 })
    return { ...base, events: base.events.map((event) => ({ ...event, text })) }
  }) as [
    ReturnType<typeof createConversationFragment>,
    ReturnType<typeof createConversationFragment>,
  ]
  return {
    word,
    labelled,
    bare,
    passage: {
      fragmentSha256: hashConversationFragment(labelled),
      eventIndex: 0,
      start: before.length,
      length: word.length,
    },
  }
}
