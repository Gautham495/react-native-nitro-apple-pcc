#if compiler(>=6.4) && canImport(FoundationModels)
  import Foundation
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension PccQuotaUsage {
    static func from(
      _ quotaUsage: PrivateCloudComputeLanguageModel.QuotaUsage
    ) -> PccQuotaUsage {
      var isApproachingLimit = false
      if case .belowLimit(let belowLimit) = quotaUsage.status {
        isApproachingLimit = belowLimit.isApproachingLimit
      }
      let resetDate = quotaUsage.resetDate.map { $0.timeIntervalSince1970 * 1000.0 }
      return PccQuotaUsage(
        isLimitReached: quotaUsage.isLimitReached,
        isApproachingLimit: isApproachingLimit,
        resetDate: resetDate,
        canSuggestLimitIncrease: quotaUsage.limitIncreaseSuggestion != nil
      )
    }
  }
#endif
