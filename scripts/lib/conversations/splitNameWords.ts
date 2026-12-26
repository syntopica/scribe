/**
 * The words of an identifier, split on `_`, `-` and case changes:
 * `dbAPIKey_v2` is `db`, `API`, `Key`, `v2`.
 */
export const splitNameWords = (name: string) =>
  name
    // One public-key qualifier, not the words "web" and "socket".
    .replaceAll('WebSocket', 'Websocket')
    .replaceAll(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/gu, ' ')
    .split(/[\s_-]+/u)
    .filter(Boolean)
