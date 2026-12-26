import ExpoModulesCore

public class OtPendingLinkModule: Module {
  public func definition() -> ModuleDefinition {
    Name("OtPendingLink")

    Function("peekPendingUrl") { () -> String? in
      nil
    }

    Function("peekCallbackUrl") { () -> String? in
      nil
    }

    Function("clearPendingUrl") {
      // iOS delivers launch URLs through Linking.
    }
  }
}
