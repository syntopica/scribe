import { SHELL_COMMAND_REST_SOURCE } from './SHELL_COMMAND_REST_SOURCE'

/** A `curl` command up to where the shell ends it. */
export const CURL_COMMAND_PATTERN = new RegExp(
  String.raw`(?<![\p{L}\p{N}_-])curl(?![\p{L}\p{N}_-])` +
    SHELL_COMMAND_REST_SOURCE,
  'gu',
)
