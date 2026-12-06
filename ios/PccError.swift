import Foundation

/// The error this library throws and rejects with.
///
/// Nitro sends a Swift error to JavaScript as `String(describing: error)`, so
/// only a message arrives. `description` therefore starts with `[pcc/<code>]`,
/// which `getPccErrorCode` in JavaScript reads back.
struct PccError: Error, CustomStringConvertible, LocalizedError {
  let code: PccErrorCode
  let message: String

  init(_ code: PccErrorCode, _ message: String) {
    self.code = code
    self.message = message
  }

  var description: String {
    return "[pcc/\(code.rawValue)] \(message)"
  }

  var errorDescription: String? {
    return description
  }

  /// Private Cloud Compute cannot be used with this OS version or SDK.
  static let unsupportedOS = PccError(
    .notAvailable,
    "Private Cloud Compute requires iOS 27 or later, in an app built with Xcode 27 or later."
  )

  static let disposed = PccError(.disposed, "This session has been disposed.")

  /// Shown in Simulator builds, where Apple reports the model as available but
  /// requests fail with an error that carries no detail.
  static let simulatorNote =
    "Private Cloud Compute does not work in the iOS Simulator. Run on a physical device."
}
