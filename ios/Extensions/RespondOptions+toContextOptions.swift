#if compiler(>=6.4) && canImport(FoundationModels)
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension RespondOptions {
    func toContextOptions() -> ContextOptions {
      let reasoningLevel = self.reasoningLevel?.toContextReasoningLevel()
      return ContextOptions(includeSchemaInPrompt: nil, reasoningLevel: reasoningLevel)
    }
  }
#endif
