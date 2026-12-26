/** What joins a value to the next command, flag or name, or closes its bracket. */
export const VALUE_JOINER_PATTERN =
  /[;&|,)\]]|\/(?=--|curl$|[A-Za-z_][\p{L}\p{N}_-]{0,64}[=:])/u
