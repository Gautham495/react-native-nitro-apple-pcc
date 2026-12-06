import type { PccUsage } from './PccUsage';

export interface RespondResult {
  /** The complete response text. */
  text: string;
  /** Token counts for this response. */
  usage: PccUsage;
}
