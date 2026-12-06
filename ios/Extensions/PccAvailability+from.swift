#if compiler(>=6.4) && canImport(FoundationModels)
  import FoundationModels

  @available(iOS 27.0, macOS 27.0, visionOS 27.0, *)
  extension PccAvailability {
    static func from(
      _ availability: PrivateCloudComputeLanguageModel.Availability
    ) -> PccAvailability {
      switch availability {
      case .available:
        #if targetEnvironment(simulator)
          return PccAvailability(status: .available, message: PccError.simulatorNote)
        #else
          return PccAvailability(status: .available, message: nil)
        #endif
      case .unavailable(.deviceNotEligible):
        return PccAvailability(
          status: .deviceNotEligible,
          message: "This device or region does not support Apple Intelligence."
        )
      case .unavailable(.systemNotReady):
        return PccAvailability(
          status: .systemNotReady,
          message: "Private Cloud Compute is not ready to serve requests."
        )
      case .unavailable(let reason):
        return PccAvailability(
          status: .unknown,
          message: "Private Cloud Compute is unavailable: \(reason)"
        )
      }
    }
  }
#endif
