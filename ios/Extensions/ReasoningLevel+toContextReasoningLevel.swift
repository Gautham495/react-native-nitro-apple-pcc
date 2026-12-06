#if compiler(>=6.4) && canImport(FoundationModels)
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension ReasoningLevel {
    func toContextReasoningLevel() -> ContextOptions.ReasoningLevel {
      switch self {
      case .light:
        return .light
      case .moderate:
        return .moderate
      case .deep:
        return .deep
      }
    }
  }
#endif
