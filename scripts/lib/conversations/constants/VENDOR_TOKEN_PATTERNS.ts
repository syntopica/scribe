import { TOKEN_LEFT_EDGE } from './TOKEN_LEFT_EDGE'
import { TOKEN_RIGHT_EDGE } from './TOKEN_RIGHT_EDGE'

/**
 * Credential shapes a vendor stamps with a fixed prefix, taken from gitleaks'
 * rules (8.30.1), applied after the generic token patterns.
 *
 * Ported from Atrium's `vendor_token_patterns.py`: Stripe live keys, Google
 * API keys, Airtable tokens, an age secret key, base64 private keys (an inline
 * one is `redactInlinePrivateKeys`) and `export NAME_KEY=value` lines reached its context output
 * from curated notes. Only prefixed shapes are kept, because a bare hex or
 * base64 run is as often a hash or an id as a secret.
 */
export const VENDOR_TOKEN_PATTERNS: readonly (readonly [RegExp, string])[] = [
  // a PEM block base64-encoded once more: "-----BEGIN" is "LS0tLS1CRUdJT"
  [
    new RegExp(
      String.raw`L${TOKEN_LEFT_EDGE}S0tLS1CRUdJT[A-Za-z0-9+/=]{40,}`,
      'gu',
    ),
    '[REDACTED:private-key]',
  ],
  // stripe-access-token
  [
    new RegExp(
      String.raw`[sr]${TOKEN_LEFT_EDGE}k_(?:test|live|prod)_[A-Za-z0-9]{10,99}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // gcp-api-key
  [
    new RegExp(
      String.raw`A${TOKEN_LEFT_EDGE}Iza[A-Za-z0-9_-]{35}(?![A-Za-z0-9-])`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // sendgrid-api-token
  [
    new RegExp(String.raw`S${TOKEN_LEFT_EDGE}G\.[A-Za-z0-9=_.-]{66}`, 'gu'),
    '[REDACTED:token]',
  ],
  // perplexity-api-key
  [
    new RegExp(
      String.raw`p${TOKEN_LEFT_EDGE}plx-[A-Za-z0-9]{48}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // airtable-personnal-access-token
  [
    new RegExp(
      String.raw`p${TOKEN_LEFT_EDGE}at[A-Za-z0-9]{14}\.[a-f0-9]{64}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // age-secret-key
  [
    /AGE-SECRET-KEY-1[QPZRY9X8GF2TVDW0S3JN54KHCE6MUA7L]{58}/gu,
    '[REDACTED:secret]',
  ],
  // jwt (header and payload both start with base64 '{"')
  [
    new RegExp(
      String.raw`e${TOKEN_LEFT_EDGE}y[A-Za-z0-9]{17,}\.ey[A-Za-z0-9/\\_-]{17,}\.[A-Za-z0-9/\\_-]{10,}={0,2}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // sourcegraph-access-token (prefixed form only)
  [
    new RegExp(
      String.raw`s${TOKEN_LEFT_EDGE}gp_(?:[a-fA-F0-9]{16}_|local_)?[a-fA-F0-9]{40}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // dropbox-short-lived-api-token
  [
    new RegExp(String.raw`s${TOKEN_LEFT_EDGE}l\.[A-Za-z0-9=_-]{135}`, 'gu'),
    '[REDACTED:token]',
  ],
  // github-fine-grained-pat
  [
    new RegExp(
      String.raw`g${TOKEN_LEFT_EDGE}ithub_pat_\w{82}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // gitlab-pat
  [
    new RegExp(
      String.raw`g${TOKEN_LEFT_EDGE}lpat-[\w-]{20}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // npm-access-token
  [
    new RegExp(
      String.raw`n${TOKEN_LEFT_EDGE}pm_[A-Za-z0-9]{36}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // huggingface-access-token
  [
    new RegExp(
      String.raw`h${TOKEN_LEFT_EDGE}f_[A-Za-z]{34}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // digitalocean-pat / -access-token / -refresh-token
  [
    new RegExp(
      String.raw`d${TOKEN_LEFT_EDGE}o[opr]_v1_[a-f0-9]{64}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // shopify-access-token and siblings
  [
    new RegExp(
      String.raw`s${TOKEN_LEFT_EDGE}hp(?:at|ca|pa|ss)_[a-fA-F0-9]{32}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // linear-api-key
  [
    new RegExp(
      String.raw`l${TOKEN_LEFT_EDGE}in_api_[A-Za-z0-9]{40}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // pypi-upload-token
  [
    new RegExp(
      String.raw`p${TOKEN_LEFT_EDGE}ypi-AgEIcHlwaS5vcmc[\w-]{50,}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // postman-api-token
  [
    new RegExp(
      String.raw`P${TOKEN_LEFT_EDGE}MAK-[a-f0-9]{24}-[a-f0-9]{34}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
  // telegram-bot-api-token
  [
    new RegExp(
      String.raw`[0-9]${TOKEN_LEFT_EDGE}[0-9]{4,15}:AA[A-Za-z0-9_-]{33}${TOKEN_RIGHT_EDGE}`,
      'gu',
    ),
    '[REDACTED:token]',
  ],
]
