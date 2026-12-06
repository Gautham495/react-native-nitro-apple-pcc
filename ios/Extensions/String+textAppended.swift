extension String {
  /// The text that was appended to `previous` to produce this string, or `nil`
  /// when this string does not start with `previous`.
  ///
  /// Compared by Unicode scalars, not characters, so a text that grows in the
  /// middle of a character (an emoji sequence, a combining mark) still counts
  /// as appended.
  func textAppended(to previous: String) -> String? {
    let scalars = self.unicodeScalars
    let previousScalars = previous.unicodeScalars
    guard scalars.starts(with: previousScalars) else {
      return nil
    }
    let appendedScalars = scalars.dropFirst(previousScalars.count)
    return String(Substring(appendedScalars))
  }
}
