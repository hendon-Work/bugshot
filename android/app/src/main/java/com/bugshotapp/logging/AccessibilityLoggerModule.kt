package com.bugshotapp.logging

import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.text.TextUtils
import com.facebook.react.bridge.*

/**
 * AccessibilityLoggerModule — RN bridge for the AccessibilityService repro step recorder.
 *
 * JS API:
 *   AccessibilityLoggerModule.isServiceEnabled() -> Promise<boolean>
 *   AccessibilityLoggerModule.openAccessibilitySettings()
 *   AccessibilityLoggerModule.getRecentSteps(maxCount: number) -> Promise<Array<{ timestamp, action, target }>>
 *   AccessibilityLoggerModule.clearSteps()
 */
class AccessibilityLoggerModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "AccessibilityLoggerModule"

    @ReactMethod
    fun isServiceEnabled(promise: Promise) {
        promise.resolve(isAccessibilityServiceEnabled())
    }

    @ReactMethod
    fun openAccessibilitySettings() {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactContext.startActivity(intent)
    }

    @ReactMethod
    fun getRecentSteps(maxCount: Int, promise: Promise) {
        try {
            val events = AccessibilityLoggerService.recentEvents.toList()
            val recent = events.takeLast(maxCount)

            val result = Arguments.createArray()
            for (event in recent) {
                val map = Arguments.createMap().apply {
                    putString("timestamp", event.timestamp)
                    putString("action", event.action)
                    putString("target", event.target)
                    putString("packageName", event.packageName)
                }
                result.pushMap(map)
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ACCESSIBILITY_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun clearSteps(promise: Promise) {
        AccessibilityLoggerService.recentEvents.clear()
        promise.resolve(null)
    }

    private fun isAccessibilityServiceEnabled(): Boolean {
        val serviceName = "${reactContext.packageName}/${AccessibilityLoggerService::class.java.canonicalName}"
        val enabledServices = Settings.Secure.getString(
            reactContext.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: return false

        val colonSplitter = TextUtils.SimpleStringSplitter(':')
        colonSplitter.setString(enabledServices)
        while (colonSplitter.hasNext()) {
            val componentName = colonSplitter.next()
            if (componentName.equals(serviceName, ignoreCase = true)) {
                return true
            }
        }
        return false
    }
}
