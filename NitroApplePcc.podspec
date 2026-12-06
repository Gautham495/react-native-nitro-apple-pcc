require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "NitroApplePcc"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  # The pod installs from iOS 16.1 so apps that still support older systems can
  # depend on it. Private Cloud Compute itself needs iOS 27: every call is
  # checked at runtime and reports "unsupported-os" / rejects below that.
  s.platforms    = { :ios => "16.1" }
  s.source       = { :git => "https://github.com/gautham495/react-native-nitro-apple-pcc.git", :tag => "#{s.version}" }

  s.source_files = [
    # Implementation (Swift)
    "ios/**/*.{swift}",
  ]

  # FoundationModels first shipped in iOS 26, so it must be weak-linked for the
  # app to launch on iOS 16.1 - 25. `weak_frameworks` reaches the app target's
  # linker flags, which a static pod's own OTHER_LDFLAGS would not.
  s.weak_frameworks = ["FoundationModels"]

  load 'nitrogen/generated/ios/NitroApplePcc+autolinking.rb'
  add_nitrogen_files(s)

  s.dependency 'React-jsi'
  s.dependency 'React-callinvoker'
  install_modules_dependencies(s)
end
