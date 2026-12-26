package expo.modules.otpendinglink

import android.content.Intent
import android.net.Uri
import android.os.SystemClock
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OtPendingLinkModule : Module() {
  companion object {
    private const val SCHEME = "shop.81841127734.app"
    private const val TTL_MS = 8000L
    private val SHOPPER_HOSTS = setOf("product", "collection", "seasonal")

    @Volatile
    private var pendingUrl: String? = null

    @Volatile
    private var pendingCallbackUrl: String? = null

    @Volatile
    private var capturedAtMs: Long = 0

    @Volatile
    private var callbackCapturedAtMs: Long = 0

    @JvmStatic
    fun capture(intent: Intent?) {
      if (intent == null) {
        return
      }
      if (isPlainLauncherStart(intent)) {
        clear()
        return
      }
      if (intent.action != Intent.ACTION_VIEW) {
        return
      }
      val url = intent.dataString
      if (url.isNullOrBlank()) {
        return
      }
      if (isCallbackUrl(url)) {
        pendingCallbackUrl = url
        callbackCapturedAtMs = SystemClock.elapsedRealtime()
        return
      }
      if (!isShopperUrl(url)) {
        return
      }
      pendingUrl = url
      capturedAtMs = SystemClock.elapsedRealtime()
    }

    @JvmStatic
    fun peek(): String? {
      val url = pendingUrl ?: return null
      if (SystemClock.elapsedRealtime() - capturedAtMs > TTL_MS) {
        clear()
        return null
      }
      return url
    }

    @JvmStatic
    fun peekCallback(): String? {
      val url = pendingCallbackUrl ?: return null
      if (SystemClock.elapsedRealtime() - callbackCapturedAtMs > TTL_MS) {
        pendingCallbackUrl = null
        callbackCapturedAtMs = 0
        return null
      }
      return url
    }

    @JvmStatic
    fun clear() {
      pendingUrl = null
      capturedAtMs = 0
      pendingCallbackUrl = null
      callbackCapturedAtMs = 0
    }

    private fun isPlainLauncherStart(intent: Intent): Boolean {
      return intent.action == Intent.ACTION_MAIN &&
        intent.hasCategory(Intent.CATEGORY_LAUNCHER) &&
        intent.data == null
    }

    private fun isCallbackUrl(url: String): Boolean {
      val uri = Uri.parse(url)
      val scheme = uri.scheme?.lowercase() ?: return false
      val host = uri.host?.lowercase() ?: ""
      return scheme == SCHEME && host == "callback"
    }

    private fun isShopperUrl(url: String): Boolean {
      val uri = Uri.parse(url)
      val scheme = uri.scheme?.lowercase() ?: return false
      val host = uri.host?.lowercase() ?: ""
      val path = uri.path?.trim('/')?.lowercase() ?: ""
      val first = path.substringBefore('/')
      if (scheme == SCHEME) {
        return SHOPPER_HOSTS.contains(host)
      }
      if (scheme == "https" && (host == "organictruth.shop" || host == "www.organictruth.shop")) {
        return SHOPPER_HOSTS.contains(first)
      }
      return false
    }
  }

  override fun definition() = ModuleDefinition {
    Name("OtPendingLink")

    Function("peekPendingUrl") {
      peek()
    }

    Function("peekCallbackUrl") {
      peekCallback()
    }

    Function("clearPendingUrl") {
      clear()
    }
  }
}
