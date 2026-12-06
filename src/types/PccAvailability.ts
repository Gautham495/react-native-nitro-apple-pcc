import type { PccAvailabilityStatus } from './PccAvailabilityStatus';

export interface PccAvailability {
  status: PccAvailabilityStatus;
  /** Extra detail for the statuses that are not `'available'`. */
  message?: string;
}
