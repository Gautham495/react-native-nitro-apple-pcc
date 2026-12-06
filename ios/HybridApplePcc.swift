import Foundation
import NitroModules

#if compiler(>=6.4) && canImport(FoundationModels)
  import FoundationModels
#endif

/// The autolinked entry point.
///
/// The pod installs from iOS 16.1, while Private Cloud Compute needs the iOS 27
/// SDK (Swift 6.4, Xcode 27) at build time and iOS 27 at run time. Each method
/// checks both and reports "unsupported" when either is missing.
final class HybridApplePcc: HybridApplePccSpec {
  func availability() throws -> Promise<PccAvailability> {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return Promise.parallel {
          let model = PrivateCloudComputeLanguageModel()
          return PccAvailability.from(model.availability)
        }
      }
    #endif
    let availability = PccAvailability(
      status: .unsupportedOs,
      message: PccError.unsupportedOS.message
    )
    return Promise.resolved(withResult: availability)
  }

  func getContextSize() throws -> Promise<Double> {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return Promise.async {
          do {
            let model = PrivateCloudComputeLanguageModel()
            let contextSize = try await model.contextSize
            return Double(contextSize)
          } catch {
            throw PccError.from(error)
          }
        }
      }
    #endif
    return Promise.rejected(withError: PccError.unsupportedOS)
  }

  func getSupportedLanguages() throws -> Promise<[String]> {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return Promise.async {
          do {
            let model = PrivateCloudComputeLanguageModel()
            let languages = try await model.supportedLanguages
            return languages.map { $0.minimalIdentifier }.sorted()
          } catch {
            throw PccError.from(error)
          }
        }
      }
    #endif
    return Promise.rejected(withError: PccError.unsupportedOS)
  }

  func supportsLocale(locale: String) throws -> Promise<Bool> {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return Promise.async {
          do {
            let model = PrivateCloudComputeLanguageModel()
            let requestedLocale = Locale(identifier: locale)
            return try await model.supportsLocale(requestedLocale)
          } catch {
            throw PccError.from(error)
          }
        }
      }
    #endif
    return Promise.resolved(withResult: false)
  }

  func quotaUsage() throws -> Promise<PccQuotaUsage> {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return Promise.parallel {
          let model = PrivateCloudComputeLanguageModel()
          return PccQuotaUsage.from(model.quotaUsage)
        }
      }
    #endif
    let quotaUsage = PccQuotaUsage(
      isLimitReached: false,
      isApproachingLimit: false,
      resetDate: nil,
      canSuggestLimitIncrease: false
    )
    return Promise.resolved(withResult: quotaUsage)
  }

  func showLimitIncreaseSuggestion() throws -> Promise<Bool> {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return Promise.async {
          let model = PrivateCloudComputeLanguageModel()
          guard let suggestion = model.quotaUsage.limitIncreaseSuggestion else {
            return false
          }
          // `show()` presents system UI, so call it on the main thread.
          await MainActor.run {
            suggestion.show()
          }
          return true
        }
      }
    #endif
    return Promise.resolved(withResult: false)
  }

  func createSession(options: CreateSessionOptions?) throws -> (any HybridPccSessionSpec) {
    #if compiler(>=6.4) && canImport(FoundationModels)
      if #available(iOS 27.0, macOS 27.0, visionOS 27.0, *) {
        return HybridPccSession(instructions: options?.instructions)
      }
    #endif
    throw PccError.unsupportedOS
  }
}
