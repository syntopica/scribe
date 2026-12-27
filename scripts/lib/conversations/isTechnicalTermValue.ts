/**
 * Whether a value after a secret or token label is a term every conversation
 * repeats: a typed array, an algorithm, a protocol version, a model name or a
 * chained call. `Uint8Array` after `messageSecret:` stood in 2,418
 * conversations and a model name after "tokens" in 6,963.
 */
export const isTechnicalTermValue = (value: string) =>
  [
    /^(?:Big)?(?:Uint|Int|Float)\d+(?:Clamped)?Array$/u,
    /^(?:HMAC-?)?(?:SHA|AES|HS|RS|ES|MD)-?\d+(?:-[A-Z]{3})?$/iu,
    /^HTTPS?\/\d/iu,
    /^(?:claude|gemini|gpt|sonnet|opus|haiku|deepseek|qwen|llama|mistral)-[a-z\d.-]+$/iu,
    /\w\([^()]*\)\.\w+\(/u,
  ].some((shape) => shape.test(value))
