#if compiler(>=6.4) && canImport(FoundationModels)
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension RespondOptions {
    /// Validates the numbers JavaScript sent before converting them: `Int(_:)`
    /// traps on NaN, infinity and out-of-range values.
    func toGenerationOptions() throws -> GenerationOptions {
      var maximumResponseTokens: Int? = nil
      if let requestedTokens = self.maximumResponseTokens {
        let isWholeNumber = requestedTokens.isFinite && requestedTokens.rounded() == requestedTokens
        guard isWholeNumber, requestedTokens >= 1, requestedTokens <= Double(Int32.max) else {
          throw PccError(
            .invalidArgument,
            "maximumResponseTokens must be a whole number of at least 1, got \(requestedTokens)."
          )
        }
        maximumResponseTokens = Int(requestedTokens)
      }

      if let temperature = self.temperature {
        guard temperature.isFinite, temperature >= 0 else {
          throw PccError(
            .invalidArgument,
            "temperature must be a finite number of at least 0, got \(temperature)."
          )
        }
      }

      return GenerationOptions(
        samplingMode: nil,
        temperature: self.temperature,
        maximumResponseTokens: maximumResponseTokens
      )
    }
  }
#endif
