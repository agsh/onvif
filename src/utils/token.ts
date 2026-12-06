/**
 * Return whether a token is absent.
 *
 * Some devices expose numeric tokens, including zero. Truthiness checks would
 * incorrectly treat zero as missing, so only nullish and empty-string values
 * are rejected here.
 */
export function isMissingToken(token: unknown): token is null | undefined | '' {
  return token === undefined || token === null || token === '';
}
