package com.bugshotapp.overlay

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

/**
 * OverlayModule — React Native bridge for the floating overlay button.
 *
 * JS API:
 *   OverlayModule.show()
 *   OverlayModule.hide()
 *   OverlayModule.isOverlayPermissionGranted() -> Promise<boolean>
 *   OverlayModule.requestOverlayPermission()
 *
 * Events:
 *   "onOverlayFabClick" — emitted when the FAB is tapped
 */
class OverlayModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "OverlayModule"

    override fun initialize() {
        super.initialize()
        OverlayService.onFabClick = {
            sendEvent("onOverlayFabClick", null)
        }
    }

    @ReactMethod
    fun show(promise: Promise) {
        try {
            if (!hasOverlayPermission()) {
                promise.reject("PERMISSION_DENIED", "SYSTEM_ALERT_WINDOW permission not granted")
                return
            }
            val intent = Intent(reactContext, OverlayService::class.java).apply {
                action = "SHOW"
            }
            reactContext.startService(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("OVERLAY_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun hide(promise: Promise) {
        try {
            val intent = Intent(reactContext, OverlayService::class.java).apply {
                action = "HIDE"
            }
            reactContext.startService(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("OVERLAY_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun isOverlayPermissionGranted(promise: Promise) {
        promise.resolve(hasOverlayPermission())
    }

    @ReactMethod
    fun requestOverlayPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(reactContext)) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${reactContext.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(intent)
        }
    }

    private fun hasOverlayPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(reactContext)
        } else {
            true
        }
    }

    private fun sendEvent(eventName: String, params: WritableMap?) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }

    @ReactMethod
    fun addListener(eventName: String) {
        // Required for RN NativeEventEmitter
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for RN NativeEventEmitter
    }
}
