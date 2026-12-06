/// The failure categories reported to JavaScript.
/// Keep the raw values in sync with `PccErrorCode` in `src/types/PccErrorCode.ts`.
enum PccErrorCode: String {
  case notAvailable = "not-available"
  case invalidArgument = "invalid-argument"
  case disposed = "disposed"
  case cancelled = "cancelled"
  case concurrentRequests = "concurrent-requests"
  case quotaLimitReached = "quota-limit-reached"
  case networkFailure = "network-failure"
  case serviceUnavailable = "service-unavailable"
  case contextSizeExceeded = "context-size-exceeded"
  case rateLimited = "rate-limited"
  case guardrailViolation = "guardrail-violation"
  case refusal = "refusal"
  case unsupportedLanguage = "unsupported-language"
  case unsupportedRequest = "unsupported-request"
  case timeout = "timeout"
  case unknown = "unknown"
}
