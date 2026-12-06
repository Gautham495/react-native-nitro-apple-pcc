package com.margelo.nitro.nitroapplepcc

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.core.Promise

/**
 * Android stub. Private Cloud Compute is an Apple service, so this reports
 * "unsupported-platform" and rejects everything that would need the model.
 * It exists so shared code can call `ApplePcc.availability()` on both platforms.
 */
@Keep
@DoNotStrip
class HybridApplePcc : HybridApplePccSpec() {
  override fun availability(): Promise<PccAvailability> {
    val availability = PccAvailability(
      PccAvailabilityStatus.UNSUPPORTED_PLATFORM,
      "Apple Private Cloud Compute is only available on iOS."
    )
    return Promise.resolved(availability)
  }

  override fun getContextSize(): Promise<Double> {
    return Promise.rejected(PccNotAvailableException())
  }

  override fun getSupportedLanguages(): Promise<Array<String>> {
    return Promise.rejected(PccNotAvailableException())
  }

  override fun supportsLocale(locale: String): Promise<Boolean> {
    return Promise.resolved(false)
  }

  override fun quotaUsage(): Promise<PccQuotaUsage> {
    val quotaUsage = PccQuotaUsage(
      isLimitReached = false,
      isApproachingLimit = false,
      resetDate = null,
      canSuggestLimitIncrease = false
    )
    return Promise.resolved(quotaUsage)
  }

  override fun showLimitIncreaseSuggestion(): Promise<Boolean> {
    return Promise.resolved(false)
  }

  override fun createSession(options: CreateSessionOptions?): HybridPccSessionSpec {
    throw PccNotAvailableException()
  }
}
