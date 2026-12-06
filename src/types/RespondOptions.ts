import type { ReasoningLevel } from './ReasoningLevel';

export interface RespondOptions {
  /** Reasoning effort. Left to Apple's default when omitted. */
  reasoningLevel?: ReasoningLevel;
  /** Upper bound on generated tokens. A whole number of at least 1. */
  maximumResponseTokens?: number;
  /** Sampling temperature. A finite number of at least 0. */
  temperature?: number;
}
