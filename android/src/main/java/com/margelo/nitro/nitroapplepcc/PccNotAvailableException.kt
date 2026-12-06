package com.margelo.nitro.nitroapplepcc

/**
 * Thrown for every Private Cloud Compute operation on Android.
 * The `[pcc/not-available]` prefix is what `getPccErrorCode` reads in JavaScript.
 */
internal class PccNotAvailableException :
  RuntimeException("[pcc/not-available] Apple Private Cloud Compute is only available on iOS.")
