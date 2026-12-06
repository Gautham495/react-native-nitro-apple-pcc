/**
 * Why Private Cloud Compute can or cannot be used right now.
 *
 * - `'available'`: Apple reports PCC as available. This does not guarantee the
 *   next request succeeds: quota, network and entitlement problems only show up
 *   when a request is made.
 * - `'device-not-eligible'`: the device or region does not support Apple
 *   Intelligence.
 * - `'system-not-ready'`: PCC is not ready to serve requests yet.
 * - `'unsupported-os'`: the device runs iOS 26 or earlier, or the app was built
 *   with an SDK older than iOS 27.
 * - `'unsupported-platform'`: not an Apple platform (Android).
 * - `'unknown'`: Apple returned a reason this library does not know.
 */
export type PccAvailabilityStatus =
  | 'available'
  | 'device-not-eligible'
  | 'system-not-ready'
  | 'unsupported-os'
  | 'unsupported-platform'
  | 'unknown';
