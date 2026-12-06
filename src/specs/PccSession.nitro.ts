import type { HybridObject } from 'react-native-nitro-modules';
import type { PccUsage } from '../types/PccUsage';
import type { RespondOptions } from '../types/RespondOptions';
import type { RespondResult } from '../types/RespondResult';

/**
 * One conversation with the Private Cloud Compute model, backed by one native
 * `LanguageModelSession`. The session keeps the transcript, so later prompts
 * see earlier turns.
 *
 * Create one with `ApplePcc.createSession(...)`. Call the built-in `dispose()`
 * when the conversation is over to release the native session early.
 *
 * Rejections carry a code: read it with `getPccErrorCode(error)`.
 */
export interface PccSession extends HybridObject<{
  ios: 'swift';
  android: 'kotlin';
}> {
  /** A unique id for this session, for logging. */
  readonly id: string;

  /** Whether a request is in flight. */
  readonly isResponding: boolean;

  /** Token counts added up over every response in this session. */
  readonly usage: PccUsage;

  /**
   * Sends a prompt and resolves with the complete response.
   *
   * A session handles one request at a time: a second call while one is in
   * flight rejects with `'concurrent-requests'`.
   */
  respond(prompt: string, options?: RespondOptions): Promise<RespondResult>;

  /**
   * Sends a prompt and streams the response.
   *
   * `onDelta` receives each new piece of text with `isReplacement` false.
   * Append it to what you have. If the model ever rewrites text it already
   * sent, `onDelta` receives the whole text so far with `isReplacement` true:
   * replace what you have with it.
   *
   * Resolves with the complete response once the stream ends.
   */
  streamResponse(
    prompt: string,
    onDelta: (delta: string, isReplacement: boolean) => void,
    options?: RespondOptions
  ): Promise<RespondResult>;

  /**
   * Cancels the requests in flight on this session. Their promises reject with
   * `'cancelled'`. Does nothing when no request is in flight.
   */
  cancel(): void;
}
