import ExpoModulesCore

public class OtPendingLinkModule: Module {
  public func definition() -> ModuleDefinition {
    Name("OtPendingLink")

    Function("consumePendingUrl") { () -> String? in
      nil
    }
  }
}
