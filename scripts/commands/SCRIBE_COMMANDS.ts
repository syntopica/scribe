import type { ScribeCommand } from './types/ScribeCommand'

/**
 * Every `scribe` subcommand, in help order. Loaded on demand so `scribe --help`
 * does not import the capture store, and each name is the suffix of the
 * `conversations:<name>` package script it replaces.
 */
export const SCRIBE_COMMANDS: Readonly<Record<string, ScribeCommand>> = {
  capture: {
    summary:
      'Capture what changed into the v2 segment store (the scheduled path)',
    usage: [
      '--root DIR [--init] [--home DIR] [--state FILE] [--source ID]... [--now ISO]',
    ],
    load: () => import('./conversationsCapture'),
  },
  export: {
    summary: 'Export provider conversations to a canonical JSONL file',
    usage: [
      '--output FILE [--home DIR] [--source ID]... [--force] [--allow-partial]',
    ],
    load: () => import('./conversationsExport'),
  },
  import: {
    summary: 'Merge an exported slice into the canonical archive',
    usage: [
      '--input FILE --archive FILE [--apply] [--backup-dir DIR] [--migration-frozen]',
    ],
    load: () => import('./conversationsImport'),
  },
  rewrite: {
    summary: 'One-off v1 repair: deduplicate provenance, redact home prefixes',
    usage: ['--archive FILE (--home PREFIX... | --redact) [--apply]'],
    load: () => import('./conversationsRewrite'),
  },
  render: {
    summary:
      'Render an archive into per-conversation files (--input, --output-dir)',
    usage: ['--input FILE --output-dir DIR [--apply]'],
    load: () => import('./conversationsRender'),
  },
  doctor: {
    summary: 'Report provider discovery and capture readiness',
    usage: ['[--home DIR] [--source ID]... [--json]'],
    load: () => import('./conversationsDoctor'),
  },
  'migrate-segments': {
    summary: 'Migrate a v1 archive into a v2 segment store',
    usage: [
      '--archive FILE --root DIR [--buckets N] [--now ISO] [--migration-frozen]',
    ],
    load: () => import('./conversationsMigrateSegments'),
  },
  'verify-segments': {
    summary: 'Verify a v2 segment store (--root)',
    usage: ['--root DIR'],
    load: () => import('./conversationsVerifySegments'),
  },
  'segments-inventory': {
    summary:
      'Print generationId, segments and pendingDeliveries of a store (--root)',
    usage: ['--root DIR --state FILE'],
    load: () => import('./conversationsSegmentsInventory'),
  },
  'segments-receive': {
    summary:
      'Link staged peer segments through the generation barrier (--root, --from)',
    usage: [
      '--root DIR --from DIR --expect-generation ID [--migration-frozen]',
    ],
    load: () => import('./conversationsSegmentsReceive'),
  },
  'segments-seed-generation': {
    summary:
      'Copy a whole staged generation without activating it (--generation)',
    usage: ['--root DIR --from DIR --generation ID [--migration-frozen]'],
    load: () => import('./conversationsSegmentsSeedGeneration'),
  },
  'export-pending': {
    summary: 'Write the pending Atrium slice as an export (--root, --output)',
    usage: ['--root DIR --state FILE --output FILE [--now ISO]'],
    load: () => import('./conversationsExportPending'),
  },
  'ack-pending': {
    summary: 'Clear pending deliveries an ingested slice satisfied (--slice)',
    usage: ['--root DIR --state FILE --slice FILE'],
    load: () => import('./conversationsAckPending'),
  },
  'export-materialized': {
    summary: 'Write the full materialized export of a store (--root, --output)',
    usage: ['--root DIR --state FILE --output FILE [--now ISO]'],
    load: () => import('./conversationsExportMaterialized'),
  },
  erase: {
    summary:
      'Erase conversations: plan, apply, verify, activate (--root required)',
    usage: [
      'plan --root DIR --output FILE [--reason WHY] [--conversation ID]... [--ids-file FILE] [--chosen-secrets FILE] [--workers N] [--now ISO]',
      'apply --root DIR --plan FILE [--migration-frozen] [--workers N] [--now ISO]',
      'verify --root DIR --plan FILE [--workers N]',
      'activate --root DIR --generation ID [--migration-frozen] [--now ISO]',
      'purge --root DIR --generation ID [--include-rollback] [--apply] [--migration-frozen]',
    ],
    load: () => import('./conversationsErase'),
  },
  'recovery-drill': {
    summary:
      'Rehearse rebuild, erasure, stale peer and rollback on a disposable copy',
    usage: [
      '--root DIR --work DIR [--exercise-erasure] [--exercise-stale-peer] [--migration-frozen]',
    ],
    load: () => import('./conversationsRecoveryDrill'),
  },
  'benchmark-segments': {
    summary: 'Acceptance benchmark of the segment format, synthetic data only',
    usage: [
      '[--artifacts N] [--changed N] [--require-warm-noop] [--require-proportional-bytes] [--max-capture-seconds N] [--max-import-seconds N] [--max-rss-bytes N] [--baseline-capture-seconds N] [--baseline-import-seconds N]',
    ],
    load: () => import('./conversationsBenchmarkSegments'),
  },
}
