# Conversation transport

Use this walkthrough to combine the sample Claude Code and Codex conversations
that ship with Scribe. Start in the repository root after
[installation](../../README.md#install). Run the blocks in order in the same
shell. The archive examples write to a new temporary directory. The last section
is for maintainers who need to update the test files.

## Inventory

```bash
work=$(mktemp -d)
home=fixtures/archive-contract/v2/home
pnpm run scribe --help
pnpm run scribe doctor --home "$home" --source claude-code,codex
```

The help lists the commands. `scribe <command> --help` prints the flags of one
command without running it, and `scribe --version` prints the version. The
inventory prints the files it found.

```text
Conversation source inventory
  claude-code  available   1 files, 0 databases
  codex        available   1 files, 0 databases
```

For your own data, set `home` to the absolute path of the home directory that
holds the client folders. Keep the output directory outside those folders and
outside version control. Check the inventory first. You can repeat `--source` or
separate IDs with commas. Add `--json` for machine-readable output.

An unavailable source reports zero files and does not fail the inventory.
Discovery skips symbolic links it encounters. It stops after 50,000 matching
files per root. A folder it cannot read and a root cut at that limit are listed
as skips, by the inventory, by capture and by export. `available` means Scribe
found a candidate file. The file may contain only editor settings.

## Export

```bash
pnpm run scribe export --home "$home" --source claude-code,codex --output "$work/export.jsonl"
```

```text
{
  "ok": true,
  "complete": true,
  ...
  "records": 2,
  "redactions": 0,
  ...
}
```

The report also gives the output path, per-source counts and the SHA-256 hash of
the payload. A zero redaction count means no matches. Check the text yourself.
The export can include code, tool output, relative paths and a machine label.

Scribe creates missing parent directories with mode `0700` and writes the file
with mode `0600`. It refuses an existing output unless you pass `--force`. If a
discovered file fails to parse or read, the default export fails without
publishing the file. A source named with `--source` that has no folder or
database at any of its roots fails it the same way. The recovery option
`--allow-partial` records skips in the manifest and sets `complete` to false.
Even a complete export can have zero records if the selected folders hold no
files, or if nothing was selected.

Scribe opens client SQLite databases read-only. It streams large Cursor
databases and JSONL files over 64 MiB. The 64 MiB limit applies to individual
JSONL lines, whole JSON and Tauri files, and values read by the Cursor adapters.
Export, import and render stage records in temporary SQLite databases and clean
them up on success or failure.

### What the redactor matches

Scribe applies
[these rules](../../scripts/lib/conversations/applyRedactionRules.ts) to
extracted event text before it builds a title from the first user message. The
credential rules do not scan every metadata field. A workspace, a source ID used
as a fallback title or a file name can contain sensitive text.

- The key rules recognize PEM private key blocks, including some inline,
  escaped, truncated and Base64 forms, and age secret keys.
- Name-based rules look for passwords, tokens, secrets, keys and salts in
  labels, assignments, environment variables, PHP `define` calls, Markdown
  tables, XML elements, SQL statements, `config set` commands and long options.
  They use the surrounding text to skip likely references and file paths. A
  value pasted without its label may survive.
- The
  [generic patterns](../../scripts/lib/conversations/constants/GENERIC_TOKEN_PATTERNS.ts)
  cover Bearer values of at least 16 non-space characters, AWS access key IDs,
  GitHub, Slack and `sk-` tokens and URL credentials. Separate rules handle
  Basic authorization, Atrium keys and password arguments in curl, MySQL,
  MariaDB, mycli and sshpass commands.
- The
  [provider patterns](../../scripts/lib/conversations/constants/VENDOR_TOKEN_PATTERNS.ts)
  include JWTs, webhook signing secrets, Slack webhook paths and specific
  formats from Airtable, Cloudflare, DigitalOcean, Discord, Dropbox, Firecrawl,
  GitHub, GitLab, Google, Hugging Face, Linear, npm, Perplexity, Postman, PyPI,
  Resend, SendGrid, Shopify, Sourcegraph, Stripe, Supabase and Telegram.

These checks depend on spelling, length and surrounding characters. A match can
hide harmless text. A missed value can stay in the archive, its backups and any
Markdown you render.

## Verify and import

Preview the merge first. Import checks both files if the destination already
exists. It rejects a hash or record count mismatch, an invalid record, an unsafe
source path or an unsupported schema.

```bash
pnpm run scribe import --input "$work/export.jsonl" --archive "$work/archive.jsonl"
```

```text
{
  "ok": true,
  "applied": false,
  "added": 2,
  "duplicates": 0,
  "updated": 0,
  "total": 2,
  ...
}
```

Review the counts and `errors`. Apply the merge to create the sample archive.

```bash
pnpm run scribe import --input "$work/export.jsonl" --archive "$work/archive.jsonl" --apply
```

The sample reports `"applied": true` and `"total": 2`. Import merges overlapping
conversations and carries forward any skips listed in either manifest. It does
not scan imported text for credentials again.

**An applied import can delete older backups.** Before replacing an existing
archive, Scribe creates a timestamped backup with mode `0600`. After replacement
it removes older files that match the same archive's automatic backup name and
timestamp format. An import that adds nothing writes no archive and no backup,
and removes none. Keep any long-term copies under different names or in a
separate directory.

Backups default to the archive's directory. Set `--backup-dir` to put them
elsewhere, even on another volume. Scribe creates the directory if needed and
prunes only there. In such a directory the backup name also carries a digest of
the archive's folder, so archives with identical file names keep their own.
Backups made there by an earlier version are no longer pruned.

## Render Markdown

Preview the file count, then write one private Markdown file per conversation.
Use a fresh directory. An existing file with the same conversation ID can be
replaced.

```bash
pnpm run scribe render --input "$work/archive.jsonl" --output-dir "$work/notes"
pnpm run scribe render --input "$work/archive.jsonl" --output-dir "$work/notes" --apply
```

Both commands report `"files": 2`. Only the second writes the files. You can
open them in any text editor. [Atrium](https://github.com/syntopica/atrium)
reads the JSONL archive directly.

## Rehearse v2 recovery

Use only the disposable archive from this walkthrough. Migration reads the
single-file archive, writes a new segment store and verifies it. The drill
changes the store you give it. Never point it at a live store.

```bash
pnpm run scribe migrate-segments --archive "$work/archive.jsonl" --root "$work/segments"
pnpm run scribe recovery-drill --root "$work/segments" --work "$work/drill" --exercise-erasure --exercise-stale-peer
```

The migration report for the sample includes these counts.

```text
    "conversations": 2,
    "events": 8,
    "conflicts": 0,
    "problems": [],
```

The drill records the baseline digests, deletes and rebuilds temporary state,
injects and erases a synthetic conversation, and checks that a peer on the old
generation must receive the new generation before it can rejoin. It activates
the original generation again and compares the digests. The JSON report lists
each step. Exit 0 means every step passed.

The drill requires a nonempty `HOME`, an active generation under `--root` and an
empty or absent `--work` directory. Neither directory may contain the other or
overlap a
[protected data location](../../scripts/lib/conversations/recoveryDrillProtectedPaths.ts),
including `SYNTOPICA_DATA` when set. The root must be a real copy without
symbolic links. You cannot override these checks.

The drill writes generations, a lock, a reference and temporary sealing files
under the root. State, the peer, exports and the erasure plan stay under the
work directory. You can discard the temporary directory after reviewing the
results. A migration freeze stops the drill with exit 75 unless you explicitly
pass `--migration-frozen` for a rehearsal during the freeze.

## Exchange between machines

Transfer only a reviewed export over an authenticated channel such as SSH.
Preview the import on the receiving machine before applying it. Leave client
databases, cookies, tokens and indexes on the original machine. Configure
transfers and schedules separately from Scribe. See
[conversation ownership](../architecture/conversation-ownership.md).

## Compatibility

Capture moved from [syntopica/agents](https://github.com/syntopica/agents) on
2026-10-11. The `conversations:<command>` package scripts remain aliases for the
corresponding Scribe commands. The `import`, `rewrite` and `render` commands
preview changes unless you pass `--apply`. The `export`, `capture` and
`migrate-segments` commands write when run.

These names stay in use through the transition to the segment store.

| Name                                             | Purpose                                                                                                                                              |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rocket-agents-conversation-export`              | Manifest kind for the single-file export                                                                                                             |
| `ROCKET_AGENTS_HOST`                             | Override the machine label. The default is the short hostname in lowercase.                                                                          |
| `ROCKET_AGENTS_ARCHIVE_LOCK_WAIT_MS`             | How long to wait for the archive write lock, in milliseconds                                                                                         |
| `CLAUDE_SECONDARY_DESKTOP_DIR`                   | Second Claude Desktop profile folder under macOS Application Support                                                                                 |
| `$HOME/.local/state/rocket-agents/conversations` | Default state directory. The disposable index respects `XDG_STATE_HOME`. The freeze marker uses `ROCKET_AGENTS_CONVERSATION_STATE` instead when set. |
| `<archive>.write-lock`                           | Lock for archive writers                                                                                                                             |

The single-file archive is called v1 even when its records say
`schemaVersion: 2`. The record schema and the storage layout have separate
versions. The
[stage 3 plan](../plans/2026-10-11-segment-archive-v2-stage-3.md#contracts-with-atrium)
describes the fields shared with Atrium.

The [contract fixtures](../../fixtures/archive-contract/v2/) include a sample
home and four files. The
[fixture tests](../../scripts/lib/conversations/ARCHIVE_CONTRACT_FIXTURE_TEST.ts)
catch changes to what Scribe writes. Atrium keeps copies in its tests.

| File                               | Purpose                                                      |
| ---------------------------------- | ------------------------------------------------------------ |
| `export.jsonl`                     | Both conversations from the sample home                      |
| `pending-slice.jsonl`              | The subset Atrium ingests with `--partial`                   |
| `erasure-plan.json`                | Applied plan for Atrium's `erase` command with `--plan`      |
| `materialized-after-erasure.jsonl` | Full export after activating the generation with the erasure |

For a named `tool_use` block, the line `tool: <Name>` uses the block's `name`.
It stands alone or follows the assistant's introduction on a new line. Atrium
matches `tool: [A-Za-z0-9_.:-]+` at a line ending to remove calls. The
[tool line test](../../scripts/lib/conversations/CONVERSATION_TOOL_CALL_LINE_TEST.ts)
pins that wording.

Only regenerate the fixtures for an intentional format change. This command
rewrites the four files in the checkout.

```bash
pnpm contract:fixture
```

Copy the changed files into Atrium's tests as part of the same format change.
Scribe's `check` package script runs the type checker, formatter check, linter
and tests.
