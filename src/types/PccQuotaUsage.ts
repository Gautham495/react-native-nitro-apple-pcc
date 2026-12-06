/**
 * The person's daily Private Cloud Compute quota. Apple exposes only these
 * coarse states, never a count of requests used or left.
 */
export interface PccQuotaUsage {
  /** The daily quota is used up. */
  isLimitReached: boolean;
  /** Below the limit, but close to it. */
  isApproachingLimit: boolean;
  /**
   * When the quota refreshes, in milliseconds since the Unix epoch. Absent when
   * Apple does not report it, which includes being well below the limit.
   */
  resetDate?: number;
  /**
   * Apple has an upgrade offer for this person. Present it with
   * `ApplePcc.showLimitIncreaseSuggestion()`.
   */
  canSuggestLimitIncrease: boolean;
}
