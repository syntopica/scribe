/**
 * How long the disposable state reduces conversations before it commits. One
 * commit per row cost about 28 ms on a USB disk, close to an hour per
 * full-archive rebuild. A batch of 1,000 rows avoided that, but long
 * conversations kept its write lock for minutes, and another Mac's sync failed
 * with "database is locked".
 */
export const CONVERSATION_STATE_TRANSACTION_MS = 2000
