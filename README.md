<p align="center"><img src="https://raw.githubusercontent.com/syntopica/scribe/main/docs/images/hero.png" width="100%" alt="scribe: one private archive for your coding agents. A robot blacks out keys on loose chat transcripts and files the copies in a cabinet"></p>

# scribe

**Export coding agent chats to a local JSONL archive with secret redaction.**

[![CI on main](https://github.com/syntopica/scribe/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/syntopica/scribe/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/syntopica/scribe/blob/main/LICENSE)
[![Node.js 22.13.0 or newer](https://img.shields.io/badge/node-%3E%3D22.13.0-blue.svg)](https://github.com/syntopica/scribe/blob/main/package.json)

Claude Code found the login bug. You fixed it in Codex. The error and the
passing test are in different chats, and one contains a password.

Scribe reads both histories without changing them. It writes one JSONL file and
masks credentials it recognizes. It can miss secrets.

<p align="center"><img src="https://raw.githubusercontent.com/syntopica/scribe/main/docs/images/how-it-works.png" width="100%" alt="How it works: read, redact, archive"></p>

## Install

Use Node.js 22.13.0 or newer and pnpm 12.28.0. From the root of
[this repository](https://github.com/syntopica/scribe), install the
dependencies. In a Git checkout this can also install Lefthook hooks.

```bash
pnpm install --frozen-lockfile
```

## Try redaction on a sample chat

Use a macOS or Linux shell to create two sample messages where Scribe looks for
Pi chats. You do not need Pi. The password is made up.

```bash
demo=$(mktemp -d)
mkdir -p "$demo/.pi/agent/sessions"
cat > "$demo/.pi/agent/sessions/login.jsonl" <<'EOF'
{"role":"user","content":"Login failed with password=demo-only-1234"}
{"role":"assistant","content":"The login works after the session fix."}
EOF
pnpm run scribe export --home "$demo" --source pi --output "$demo/export.jsonl"
grep -o '"text":"[^"]*"' "$demo/export.jsonl"
```

The export reports one record and one redaction. The last command prints both
messages, with the password masked.

```text
"text":"Login failed with password=[REDACTED:secret]"
"text":"The login works after the session fix."
```

Preview a merge in the same shell.

```bash
pnpm run scribe import --input "$demo/export.jsonl" --archive "$demo/archive.jsonl"
```

```text
  "ok": true,
  "applied": false,
  "added": 1,
  "duplicates": 0,
  ...
```

Import needs `--apply` to write the archive. The
[walkthrough](https://github.com/syntopica/scribe/blob/main/docs/runbooks/conversation-transport.md)
combines two clients and renders the result in Markdown.

## What you get

- Count local files and databases by client before you export.
- Get one JSON object per conversation after a manifest line. Messages and tool
  results stay in order.
- Merge overlapping sessions by stable conversation and event IDs. See how many
  records repeat.
- Check the schema, record count and SHA-256 hash against the manifest on
  import.
- Write one Markdown file per conversation to read in your editor.

## Supported clients

[Scribe recognizes 13 source IDs](https://github.com/syntopica/scribe/blob/main/scripts/lib/conversations/resolveSourceDefinitions.ts).
Claude Code and Claude Desktop share one.

| Client                         | Source ID                         | What Scribe looks for                                                                                      |
| ------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Claude Code, Claude Desktop    | `claude-code`                     | Claude Code project transcripts and, on macOS, local agent sessions from up to two Claude Desktop profiles |
| Codex                          | `codex`                           | Current and archived JSONL sessions                                                                        |
| Continue, Gemini CLI           | `continue`, `gemini`              | Local JSON files                                                                                           |
| Cursor                         | `cursor`                          | Workspace and global SQLite databases                                                                      |
| Hermes, Oh My Pi, OpenClaw, Pi | `hermes`, `omp`, `openclaw`, `pi` | JSON and JSONL files                                                                                       |
| OpenCode                       | `opencode`                        | Local files, SQLite and desktop Tauri stores                                                               |
| Treechat                       | `treechat`                        | Local exports you supply                                                                                   |
| Trae                           | `trae`                            | Readable local files and SQLite only. Scribe cannot decrypt the assistant database.                        |
| Windsurf                       | `windsurf`                        | Local editor databases only. Scribe cannot fetch Cascade history from the server.                          |

## Privacy and safety

Scribe checks all listed sources under your home directory unless you set
`--home` or narrow the scan with `--source`. It reads selected SQLite tables in
read-only mode. Scribe does not upload conversations.

[Redaction rules](https://github.com/syntopica/scribe/blob/main/scripts/lib/conversations/applyRedactionRules.ts)
replace matches in messages and tool output with markers.

- Private key blocks, including some escaped and encoded forms.
- Passwords, API keys, tokens and secrets in recognized labels, assignments,
  environment variables and command flags.
- Basic authorization headers, Bearer tokens, credentials before the `@` in URLs
  and passwords in curl, MySQL, MariaDB, mycli and sshpass commands.
- AWS access key IDs, JWTs, `sk-` keys, Atrium keys and
  [provider tokens](https://github.com/syntopica/scribe/blob/main/scripts/lib/conversations/constants/VENDOR_TOKEN_PATTERNS.ts)
  such as GitHub, GitLab, Stripe, Google and Slack credentials.

Scribe replaces the supplied home path and your account's home path with
`[HOME]` in titles, event text and workspace fields. Relative file names,
machine labels, email addresses, code and unrecognized secrets can remain. One
known miss is a password in a Markdown table row, such as
`| Password | demo-only-1234 |`. New rules do not clean old exports
automatically.

Exports, archives and automatic backups are plain text with owner-only
permissions (`0600` on Unix). An applied import keeps only the latest automatic
backup for that archive in the backup directory. Review the text and metadata
before you share anything. If you need a public example, use made-up data.

## Status and limits

[Version 0.1.0](https://github.com/syntopica/scribe/blob/main/CHANGELOG.md) is
an early release. Discovery covers macOS and Linux paths. CI runs on Ubuntu.
There are no Windows-specific paths. A file count does not prove a chat was
saved.

Start with the single-file archive (v1). The optional v2 segment store appends
changes in files named by their content hashes. You can migrate, verify, erase
and rehearse recovery. The
[migration plan](https://github.com/syntopica/scribe/blob/main/docs/plans/2026-10-11-segment-archive-v2-stage-3.md)
still lists a full recovery drill, a comparison of the Atrium indexes and a
transfer test across four installations as open. Keep your v1 copy.

Scribe cannot restore a session into a client. Use the client's own history to
resume work and back up the original files for recovery. Scribe has no search
index or built-in sync service.

## Where it fits in Syntopica

Scribe works alone. [Atrium](https://github.com/syntopica/atrium) can index and
search the archive directly. Use [Brain](https://github.com/syntopica/brain) for
notes you choose to keep alongside that history.

## Compatibility

Atrium filters named tool calls using the exact line `tool: <Name>` in assistant
text. See the
[format guide](https://github.com/syntopica/scribe/blob/main/docs/runbooks/conversation-transport.md#compatibility)
for the shared tests and legacy names.

## Documentation

| Guide                                                                                                                   | What it covers                                            |
| ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [Conversation transport](https://github.com/syntopica/scribe/blob/main/docs/runbooks/conversation-transport.md)         | Inventory, export, import, backups, Markdown and recovery |
| [Conversation ownership](https://github.com/syntopica/scribe/blob/main/docs/architecture/conversation-ownership.md)     | Where capture ends and indexing starts                    |
| [Archive design](https://github.com/syntopica/scribe/blob/main/docs/adr/0002-canonical-conversation-transport.md)       | Why Scribe uses a common format                           |
| [Segment store plan](https://github.com/syntopica/scribe/blob/main/docs/plans/2026-10-11-segment-archive-v2-stage-3.md) | v2 data formats, verification and rollback                |
| [Capability map](https://github.com/syntopica/scribe/blob/main/docs/research/conversation-capability-map.md)            | Historical coverage as of August 2026                     |

## Contributing

Follow
[CONTRIBUTING.md](https://github.com/syntopica/.github/blob/main/CONTRIBUTING.md).
Use made-up data in [issues](https://github.com/syntopica/scribe/issues). Report
security problems
[privately](https://github.com/syntopica/scribe/security/advisories/new).

## License

[MIT](https://github.com/syntopica/scribe/blob/main/LICENSE)
