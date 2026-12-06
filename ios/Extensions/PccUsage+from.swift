#if compiler(>=6.4) && canImport(FoundationModels)
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension PccUsage {
    static func from(_ usage: LanguageModelSession.Usage) -> PccUsage {
      return PccUsage(
        inputTokens: Double(usage.input.totalTokenCount),
        cachedInputTokens: Double(usage.input.cachedTokenCount),
        outputTokens: Double(usage.output.totalTokenCount),
        reasoningTokens: Double(usage.output.reasoningTokenCount),
        totalTokens: Double(usage.totalTokenCount)
      )
    }
  }
#endif
