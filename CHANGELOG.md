# Changelog

Notable changes to scribe. Versions follow semantic versioning; one tag per
release.

## [Unreleased]

### Added

- `scribe --version`, and `scribe <command> --help` with the flags of each
  command. Until now `--help` after a command name ran the command.
- `scribe erase plan --reason redaction --chosen-secrets FILE` also replaces
  secrets a person pointed out and no rule can tell from a word. The file and
  the plan name their places, never their values.

### Changed

- `scribe erase plan|apply|verify` spread segments over worker threads
  (`--workers`, default 4), run the redactor once per text in a redaction plan,
  and print one progress line per segment on stderr.
- A redaction chases a removed value into other text unless it is no secret
  there: a date, path, version, command flag or technical term, or a value that
  is not random after a bare `key` label, such as an issue key. Those are
  redacted where they stand and no longer everywhere else. `erase verify`
  searches for the same values.
- A removed password without digits is chased too when it mixes upper case,
  lower case and symbols, and so is a token used as the user name of a URL.

### Fixed

- A new capture no longer puts a removed value back when today's patterns hide
  more than the archive in one place of a message and less in another.
- Acknowledging a delivery no longer removes a pending mark that a sync or
  capture wrote while the slice was being compared.
- Importing the same export twice no longer replaces the backup of what came
  before with a copy of the current archive.
- Archives with the same file name no longer prune each other's backups in a
  shared `--backup-dir`. Backups made there by an earlier version stay.
- `export --source` no longer reports `complete: true` for a source with nothing
  to read on this computer: it is listed in `skipped`.
- A folder that cannot be read, or a root cut at 50,000 files, is listed in
  `skipped` and makes `capture` and `export` report failure.
- Capturing an original again no longer puts back what a redaction removed: an
  event the archive holds redacted stays redacted, although the file on disk
  still has the plain text. This holds too for an event captured before the
  patterns changed, whose id is no longer the same: its time and the text around
  its markers identify it.
- A redaction hides everything either the patterns or the known values find in
  the text as it came, so a value a pattern cuts, as at the comma of an unquoted
  password, or two that overlap leave no piece in sight.
- A redacted `bearer` header keeps its case and spacing. Rewritten as `Bearer`,
  it hid which value had been removed from the search for its other copies.
- An issue key, a prefixed task id, a package version or a dated record after a
  bare `key` label is no longer redacted. A random value there, or a bare UUID,
  still is.
- A path under `[HOME]/` and a numeric setting such as `RETRY_LIMIT_SECONDS=9`
  are no longer searched for as secrets in other text.
- A random password with two slashes is no longer taken for a path, which kept
  its bare copies readable.
- The name `1Password` after the word "password" is no longer redacted.
- Applying an erasure no longer fails on a record over 64 MiB, or on an archive
  too large for 32 segments.
- Applying an erasure no longer fails with `Invalid string length` when several
  very large conversations land in the same segment: it seals more than one.
- `curl -u` with an empty user name, a `curl` command with escaped quotes around
  a `;` or `|`, and unquoted upper-case password variables such as
  `DB_PASSWORD=84629175` are redacted.
- `MYSQL_PWD` and `PGPASSWORD` are redacted like `DB_PASSWORD`, in assignments,
  YAML and JSON. A value under eight characters stays, and so does an unquoted
  plain word with text after it.
- The password of `curl -u` is redacted when the user was already replaced by a
  marker.
- The value of a PHP `define` whose name is a password, key, secret, token or
  salt is redacted, as in `wp-config.php`, and so is a salt such as `AUTH_SALT`
  in an assignment. `WP_CACHE_KEY_SALT` in a `define` stays readable.
- A credential assigned to an array subscript, as in
  `config['password'] = "..."`, is redacted.
- Credentials in Markdown tables are redacted: the cells under a header such as
  "Password" or "API token", and the cell after such a name. A password under
  eight characters stays.
- The value after `config set` and a credential name (`wp`, `npm`, `redis-cli`),
  of `--dbpass` and `--user_pass`, of SQL `IDENTIFIED BY` and `WITH PASSWORD`,
  and of an XML element such as `<password>` is redacted.

## [0.1.0] - 2026-12-26

First tagged release. Scribe was split out of `syntopica/agents` and captures
agent conversations into a redacted, segmented archive.

### Added

- Versioned contract fixture that pins the archive wire format, and the Atrium
  contract for erasure plans, inventory and pending slices.
- Segment erasure: `scribe erase plan|apply|verify|activate`, replacement of
  redacted fragments, and purge of a generation nothing selects.
- `segments-receive` and `segments-seed-generation`, and exports stamped with
  their generation and lineage.
- `recovery-drill` for a disposable copy of the archive.
- A freeze sentinel that stops every write during a migration.
- `--redact` to run the redactor again over a v1 archive, including bare copies
  of removed values.
- Optional backup directory for `conversations:import`.
- Redaction of quoted and lowercase field names, bold labels, credential flags,
  `curl -u` and vendor tokens glued to other text.

### Changed

- Materialized records and pending deliveries are written in bounded
  transactions, and the state's integrity is checked daily instead of on every
  open.
- Erase plan and verify stream segment entries instead of reading whole
  segments, and find removed values in one pass per text.
- LF lines are read in linear time.
- New captures archive Claude Code tool output as role `tool` and harness-only
  text as role `system`.

### Fixed

- Private keys: escaped, truncated, encrypted and inline PEM blocks lose their
  body without taking the text around them.
- Passwords in URLs of any scheme are redacted; references, descriptions, file
  paths and public keys are not.
- Events keep their source order when timestamps are equal or run backwards.
- A growing conversation is reduced without holding every copy in memory, and
  segments are bounded by bytes as well as fragments.
- The capture cache survives a reboot that renumbers the volume.
- Imports report what an export left out, read records larger than the per-file
  bound, and sweep abandoned temporary directories.
- The archive backup is cloned on APFS and refuses an existing target.

### Known limits

- Credentials inside Markdown tables are not redacted yet.
- The new redaction rules apply to new captures. Conversations archived earlier
  keep their text until the archive is rewritten.
