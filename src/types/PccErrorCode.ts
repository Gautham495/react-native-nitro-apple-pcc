/**
 * The failure categories this library reports. Read one from a caught error
 * with `getPccErrorCode(error)`.
 */
export type PccErrorCode =
  | 'not-available'
  | 'invalid-argument'
  | 'disposed'
  | 'cancelled'
  | 'concurrent-requests'
  | 'quota-limit-reached'
  | 'network-failure'
  | 'service-unavailable'
  | 'context-size-exceeded'
  | 'rate-limited'
  | 'guardrail-violation'
  | 'refusal'
  | 'unsupported-language'
  | 'unsupported-request'
  | 'timeout'
  | 'unknown';
