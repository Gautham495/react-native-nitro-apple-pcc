import type { PccErrorCode } from './types/PccErrorCode';

const CODE_PATTERN = /\[pcc\/([a-z-]+)\]/;

const KNOWN_CODES: ReadonlySet<string> = new Set<PccErrorCode>([
  'not-available',
  'invalid-argument',
  'disposed',
  'cancelled',
  'concurrent-requests',
  'quota-limit-reached',
  'network-failure',
  'service-unavailable',
  'context-size-exceeded',
  'rate-limited',
  'guardrail-violation',
  'refusal',
  'unsupported-language',
  'unsupported-request',
  'timeout',
  'unknown',
]);

/**
 * Reads the failure category out of an error thrown or rejected by this
 * library. Returns `undefined` for errors that did not come from it.
 *
 * Native errors reach JavaScript as a message only, so the native side puts
 * the category in the message as `[pcc/<code>]`, and this reads it back.
 */
export function getPccErrorCode(error: unknown): PccErrorCode | undefined {
  if (!(error instanceof Error)) {
    return undefined;
  }
  const match = CODE_PATTERN.exec(error.message);
  const code = match?.[1];
  if (code === undefined || !KNOWN_CODES.has(code)) {
    return undefined;
  }
  return code as PccErrorCode;
}
