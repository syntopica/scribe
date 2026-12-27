import { REDACTION_SENTINEL_ALNUM as A } from './REDACTION_SENTINEL_ALNUM'

/**
 * One fake token per vendor shape, assembled at run time so the repository
 * holds no string a secret scanner would flag. Shapes follow the gitleaks
 * 8.30.1 rules each one names, as Atrium's `test_vendor_token_redaction.py`.
 */
export const VENDOR_TOKEN_SENTINELS: Record<string, string> = {
  stripe: 'sk_' + 'live_' + A.slice(0, 24),
  gcp: 'AI' + 'za' + A.slice(0, 35),
  sendgrid: 'SG' + '.' + A.slice(0, 22) + '.' + A.slice(0, 43),
  perplexity: 'pplx' + '-' + A.slice(0, 48),
  airtable: 'pat' + A.slice(0, 14) + '.' + '0123456789abcdef'.repeat(4),
  age:
    'AGE-SECRET-' +
    'KEY-1' +
    'QPZRY9X8GF2TVDW0S3JN54KHCE6MUA7L'.repeat(2).slice(0, 58),
  jwt: 'ey' + A.slice(0, 20) + '.ey' + A.slice(0, 20) + '.' + A.slice(0, 16),
  'github-fine-grained': 'github' + '_pat_' + A.repeat(2).slice(0, 82),
  gitlab: 'gl' + 'pat-' + A.slice(0, 20),
  npm: 'np' + 'm_' + A.slice(0, 36),
  digitalocean: 'do' + 'p_v1_' + '0123456789abcdef'.repeat(4),
  'base64-pem': 'LS0tLS1' + 'CRUdJT' + A.slice(0, 60),
  bearer: 'Bear' + 'er ' + A.slice(0, 24),
  'aws-access-key': 'AK' + 'IA' + 'ABCDEFGHIJKLMNOP',
  'github-classic': 'gh' + 'p_' + A.slice(0, 36),
  openai: 's' + 'k-' + A.slice(0, 32),
  slack: 'xo' + 'xb-' + A.slice(0, 24),
  'url-credentials': 'https:' + '//user:' + A.slice(0, 12) + '@db',
  sourcegraph: 'sg' + 'p_' + '0123456789abcdef'.repeat(3).slice(0, 40),
  dropbox: 'sl' + '.' + A.repeat(2).slice(0, 135),
  huggingface: 'h' + 'f_' + 'abcdefgh'.repeat(5).slice(0, 34),
  shopify: 'shp' + 'at_' + '0123456789abcdef'.repeat(2),
  linear: 'lin' + '_api_' + A.slice(0, 40),
  pypi: 'pypi-' + 'AgEIcHlwaS5vcmc' + A.slice(0, 60),
  postman:
    'PMAK' +
    '-' +
    '0123456789abcdef'.repeat(2).slice(0, 24) +
    '-' +
    '0123456789abcdef'.repeat(3).slice(0, 34),
  telegram: '12345678' + ':AA' + A.slice(0, 33),
  atrium: 'atrium' + '_' + 'aB3_-'.repeat(8) + 'xYz',
  'atrium-capitals': 'atrium' + '_' + 'A'.repeat(43),
  cloudflare: 'cf' + 'ut_' + A.slice(0, 40) + '0123456789',
  resend: 're' + '_' + A.slice(0, 8) + '_' + A.slice(8, 32),
  'supabase-access': 'sb' + 'p_' + '0123456789abcdef'.repeat(3).slice(0, 40),
  'supabase-secret': 'sb' + '_secret_' + A.slice(0, 31),
  'google-oauth-secret': 'GOC' + 'SPX-' + A.slice(0, 28),
  'google-access': 'ya' + '29.' + A.slice(0, 60),
  'google-refresh': '1/' + '/0' + A.slice(0, 40),
  'google-aq': 'A' + 'Q.' + A.slice(0, 50),
  'webhook-signing': 'wh' + 'sec_' + A.slice(0, 32),
  firecrawl: 'fc' + '-' + '0123456789abcdef'.repeat(3).slice(0, 32),
  'discord-bot':
    'MT' + A.slice(0, 24) + '.' + A.slice(0, 6) + '.' + A.slice(0, 38),
  'slack-webhook':
    'hooks.slack' +
    '.com/services/T0' +
    A.slice(0, 8) +
    '/B0' +
    A.slice(0, 8) +
    '/' +
    A.slice(0, 24),
}
