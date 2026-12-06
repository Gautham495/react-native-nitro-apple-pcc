import { NitroModules } from 'react-native-nitro-modules';
import type { ApplePcc as ApplePccSpec } from './specs/ApplePcc.nitro';

/**
 * Entry point to Apple Private Cloud Compute.
 *
 * ```ts
 * import { ApplePcc } from 'react-native-nitro-apple-pcc'
 * ```
 */
export const ApplePcc =
  NitroModules.createHybridObject<ApplePccSpec>('ApplePcc');

export { getPccErrorCode } from './getPccErrorCode';

export type { ApplePcc as ApplePccSpec } from './specs/ApplePcc.nitro';
export type { PccSession } from './specs/PccSession.nitro';
export type { CreateSessionOptions } from './types/CreateSessionOptions';
export type { PccAvailability } from './types/PccAvailability';
export type { PccAvailabilityStatus } from './types/PccAvailabilityStatus';
export type { PccErrorCode } from './types/PccErrorCode';
export type { PccQuotaUsage } from './types/PccQuotaUsage';
export type { PccUsage } from './types/PccUsage';
export type { ReasoningLevel } from './types/ReasoningLevel';
export type { RespondOptions } from './types/RespondOptions';
export type { RespondResult } from './types/RespondResult';
