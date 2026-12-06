#if compiler(>=6.4) && canImport(FoundationModels)
  import Foundation
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension PccError {
    /// Maps an error thrown by Foundation Models to a `PccError`.
    static func from(_ error: any Error) -> PccError {
      if let pccError = error as? PccError {
        return pccError
      }
      if error is CancellationError {
        return PccError(.cancelled, "The request was cancelled.")
      }
      if let modelError = error as? PrivateCloudComputeLanguageModel.Error {
        switch modelError {
        case .quotaLimitReached(let details):
          return PccError(.quotaLimitReached, details.debugDescription)
        case .networkFailure(let details):
          return PccError(.networkFailure, details.debugDescription)
        case .serviceUnavailable(let details):
          return PccError(.serviceUnavailable, details.debugDescription)
        @unknown default:
          return unknown(modelError.debugDescription)
        }
      }
      if let languageModelError = error as? LanguageModelError {
        switch languageModelError {
        case .contextSizeExceeded(let details):
          return PccError(.contextSizeExceeded, details.debugDescription)
        case .rateLimited(let details):
          return PccError(.rateLimited, details.debugDescription)
        case .guardrailViolation(let details):
          return PccError(.guardrailViolation, details.debugDescription)
        case .refusal(let details):
          return PccError(.refusal, details.debugDescription)
        case .unsupportedLanguageOrLocale(let details):
          return PccError(.unsupportedLanguage, details.debugDescription)
        case .unsupportedCapability(let details):
          return PccError(.unsupportedRequest, details.debugDescription)
        case .unsupportedTranscriptContent(let details):
          return PccError(.unsupportedRequest, details.debugDescription)
        case .unsupportedGenerationGuide(let details):
          return PccError(.unsupportedRequest, details.debugDescription)
        case .timeout(let details):
          return PccError(.timeout, details.debugDescription)
        @unknown default:
          return unknown(languageModelError.debugDescription)
        }
      }
      if let sessionError = error as? LanguageModelSession.Error {
        switch sessionError {
        case .concurrentRequests:
          return PccError(
            .concurrentRequests,
            "This session is already responding. Wait for that request, or use another session."
          )
        case .transcriptMutationWhileResponding:
          return PccError(.concurrentRequests, sessionError.localizedDescription)
        @unknown default:
          return unknown(sessionError.localizedDescription)
        }
      }
      return unknown(error.localizedDescription)
    }

    /// An error this library has no code for. In the Simulator that is the
    /// expected result of every request, so say why.
    private static func unknown(_ detail: String) -> PccError {
      #if targetEnvironment(simulator)
        return PccError(.unknown, "\(detail) \(PccError.simulatorNote)")
      #else
        return PccError(.unknown, detail)
      #endif
    }
  }
#endif
