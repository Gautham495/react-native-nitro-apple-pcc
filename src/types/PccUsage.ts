/** Token counts for one response, or the running total of a session. */
export interface PccUsage {
  /** Tokens sent to the model, cached ones included. */
  inputTokens: number;
  /** The part of `inputTokens` that was served from cache. */
  cachedInputTokens: number;
  /** Tokens the model generated, reasoning included. */
  outputTokens: number;
  /** The part of `outputTokens` spent on reasoning. */
  reasoningTokens: number;
  /** Input plus output tokens. */
  totalTokens: number;
}
