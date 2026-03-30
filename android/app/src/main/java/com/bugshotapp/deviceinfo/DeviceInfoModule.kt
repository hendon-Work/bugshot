package com.bugshotapp.deviceinfo

import android.os.Build
import com.facebook.react.bridge.*

/**
 * DeviceInfoModule — Collects device model, OS version, and app version.
 *
 * JS API:
 *   DeviceInfoModule.getDeviceInfo() -> Promise<{ model, os, appVersion }>
 */
class DeviceInfoModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "DeviceInfoModule"

    @ReactMethod
    fun getDeviceInfo(promise: Promise) {
        try {
            val info = Arguments.createMap().apply {
                putString("model", getDeviceModel())
                putString("os", getOSVersion())
                putString("appVersion", getAppVersion())
            }
            promise.resolve(info)
        } catch (e: Exception) {
            promise.reject("DEVICE_INFO_ERROR", e.message, e)
        }
    }

    private fun getDeviceModel(): String {
        val manufacturer = Build.MANUFACTURER.replaceFirstChar { it.uppercase() }
        val model = Build.MODEL
        return if (model.startsWith(manufacturer, ignoreCase = true)) {
            model
        } else {
            "$manufacturer $model"
        }
    }

    private fun getOSVersion(): String {
        return "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})"
    }

    private fun getAppVersion(): String {
        return try {
            val packageInfo = reactContext.packageManager.getPackageInfo(reactContext.packageName, 0)
            val versionName = packageInfo.versionName ?: "unknown"
            val versionCode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                packageInfo.longVersionCode
            } else {
                @Suppress("DEPRECATION")
                packageInfo.versionCode.toLong()
            }
            "$versionName (build $versionCode)"
        } catch (e: Exception) {
            "unknown"
        }
    }
}
