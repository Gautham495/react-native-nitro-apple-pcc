import type { HybridObject } from 'react-native-nitro-modules';
import type { CreateSessionOptions } from '../types/CreateSessionOptions';
import type { PccAvailability } from '../types/PccAvailability';
import type { PccQuotaUsage } from '../types/PccQuotaUsage';
import type { PccSession } from './PccSession.nitro';

/**
 * Entry point to Apple Private Cloud Compute.
 *
 * Rejections carry a code: read it with `getPccErrorCode(error)`.
 */
export interface ApplePcc extends HybridObject<{
  ios: 'swift';
  android: 'kotlin';
}> {
  /**
   * Whether Private Cloud Compute can be used on this device right now.
   * Never rejects.
   */
  availability(): Promise<PccAvailability>;

  /**
   * The model's context window in tokens (32K at the time of writing).
   * Rejects with `'not-available'` where PCC is not supported.
   */
  getContextSize(): Promise<number>;

  /**
   * The languages the model supports, as BCP 47 tags such as `'en'`.
   * Rejects with `'not-available'` where PCC is not supported.
   */
  getSupportedLanguages(): Promise<string[]>;

  /**
   * Whether the model supports a locale, given as a BCP 47 tag such as
   * `'en-US'`. Resolves to false where PCC is not supported.
   */
  supportsLocale(locale: string): Promise<boolean>;

  /**
   * The person's daily quota state. Where PCC is not supported it resolves to
   * a state with every flag false.
   */
  quotaUsage(): Promise<PccQuotaUsage>;

  /**
   * Presents Apple's system UI for raising the daily limit, when Apple has an
   * offer for this person. Resolves to whether the UI was presented.
   */
  showLimitIncreaseSuggestion(): Promise<boolean>;

  /**
   * Creates a session. Throws `'not-available'` where PCC is not supported
   * (iOS 26 and earlier, Android), so check `availability()` first.
   */
  createSession(options?: CreateSessionOptions): PccSession;
}
