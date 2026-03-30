package com.bugshotapp

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager
import com.bugshotapp.overlay.OverlayModule
import com.bugshotapp.capture.ScreenCaptureModule
import com.bugshotapp.capture.ScreenRecorderModule
import com.bugshotapp.deviceinfo.DeviceInfoModule
import com.bugshotapp.logging.LogcatModule
import com.bugshotapp.logging.AccessibilityLoggerModule

/**
 * Registers all BugShot native modules with React Native.
 */
class BugShotPackage : ReactPackage {

    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(
            OverlayModule(reactContext),
            ScreenCaptureModule(reactContext),
            ScreenRecorderModule(reactContext),
            DeviceInfoModule(reactContext),
            LogcatModule(reactContext),
            AccessibilityLoggerModule(reactContext),
        )
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
