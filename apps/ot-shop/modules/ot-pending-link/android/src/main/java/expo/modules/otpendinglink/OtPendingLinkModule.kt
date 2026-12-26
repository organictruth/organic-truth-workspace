package expo.modules.otpendinglink

import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OtPendingLinkModule : Module() {
  companion object {
    @Volatile
    private var pendingUrl: String? = null

    @JvmStatic
    fun capture(intent: Intent?) {
      val url = intent?.dataString
      if (!url.isNullOrBlank()) {
        pendingUrl = url
      }
    }

    @JvmStatic
    fun consume(): String? {
      val url = pendingUrl
      pendingUrl = null
      return url
    }
  }

  override fun definition() = ModuleDefinition {
    Name("OtPendingLink")

    Function("consumePendingUrl") {
      consume()
    }
  }
}
