export type ConversationPathInspection =
  | { kind: 'skip' }
  | { kind: 'unreadable' }
  | { kind: 'file'; path: string }
  | { kind: 'directory'; paths: string[] }
