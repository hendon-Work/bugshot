package com.bugshotapp.capture

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Handler
import android.os.Looper
import android.util.DisplayMetrics
import android.view.WindowManager
import com.facebook.react.bridge.*
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.*

/**
 * ScreenCaptureModule — Captures screenshots via MediaProjection API.
 *
 * JS API:
 *   ScreenCaptureModule.requestPermission() -> Promise<boolean>
 *   ScreenCaptureModule.capture() -> Promise<string>  // returns file path
 */
class ScreenCaptureModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var virtualDisplay: VirtualDisplay? = null
    private var imageReader: ImageReader? = null
    private var capturePromise: Promise? = null

    companion object {
        const val REQUEST_CODE = 1001
        private var pendingPermissionPromise: Promise? = null
        private var resultCode: Int = -1
        private var resultData: Intent? = null
        var hasPermission = false
            private set

        fun handleActivityResult(requestCode: Int, rCode: Int, data: Intent?) {
            if (requestCode == REQUEST_CODE) {
                if (rCode == Activity.RESULT_OK && data != null) {
                    resultCode = rCode
                    resultData = data
                    hasPermission = true
                    pendingPermissionPromise?.resolve(true)
                } else {
                    hasPermission = false
                    pendingPermissionPromise?.resolve(false)
                }
                pendingPermissionPromise = null
            }
        }
    }

    override fun getName(): String = "ScreenCaptureModule"

    @ReactMethod
    fun requestPermission(promise: Promise) {
        val activity = currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "Activity is not available")
            return
        }

        if (hasPermission && resultData != null) {
            promise.resolve(true)
            return
        }

        pendingPermissionPromise = promise
        val projectionManager =
            reactContext.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
        activity.startActivityForResult(
            projectionManager.createScreenCaptureIntent(),
            REQUEST_CODE
        )
    }

    @ReactMethod
    fun capture(promise: Promise) {
        if (!hasPermission || resultData == null) {
            promise.reject("NO_PERMISSION", "MediaProjection permission not granted")
            return
        }

        capturePromise = promise

        // Start foreground service first (required on Android 14+)
        val serviceIntent = Intent(reactContext, MediaProjectionService::class.java).apply {
            action = MediaProjectionService.ACTION_START
            putExtra(MediaProjectionService.EXTRA_RESULT_CODE, resultCode)
            putExtra(MediaProjectionService.EXTRA_RESULT_DATA, resultData)
        }
        reactContext.startService(serviceIntent)

        // Wait briefly for the service to start, then capture
        Handler(Looper.getMainLooper()).postDelayed({
            performCapture()
        }, 300)
    }

    private fun performCapture() {
        val mediaProjection = MediaProjectionService.mediaProjection
        if (mediaProjection == null) {
            capturePromise?.reject("PROJECTION_ERROR", "MediaProjection not available")
            capturePromise = null
            return
        }

        val wm = reactContext.getSystemService(Context.WINDOW_SERVICE) as WindowManager
        val metrics = DisplayMetrics()
        @Suppress("DEPRECATION")
        wm.defaultDisplay.getRealMetrics(metrics)

        val width = metrics.widthPixels
        val height = metrics.heightPixels
        val density = metrics.densityDpi

        imageReader = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 2)

        virtualDisplay = mediaProjection.createVirtualDisplay(
            "BugShotCapture",
            width, height, density,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
            imageReader!!.surface,
            null, null
        )

        // Delay slightly to allow a frame to render
        Handler(Looper.getMainLooper()).postDelayed({
            saveScreenshot()
        }, 150)
    }

    private fun saveScreenshot() {
        try {
            val image = imageReader?.acquireLatestImage()
            if (image == null) {
                capturePromise?.reject("CAPTURE_FAILED", "No image captured")
                cleanup()
                return
            }

            val planes = image.planes
            val buffer = planes[0].buffer
            val pixelStride = planes[0].pixelStride
            val rowStride = planes[0].rowStride
            val rowPadding = rowStride - pixelStride * image.width

            val bitmap = Bitmap.createBitmap(
                image.width + rowPadding / pixelStride,
                image.height,
                Bitmap.Config.ARGB_8888
            )
            bitmap.copyPixelsFromBuffer(buffer)
            image.close()

            // Crop to exact screen width
            val croppedBitmap = Bitmap.createBitmap(bitmap, 0, 0, image.width, image.height)
            if (croppedBitmap != bitmap) bitmap.recycle()

            // Save to file
            val timestamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
            val dir = File(reactContext.cacheDir, "bugshot_captures")
            dir.mkdirs()
            val file = File(dir, "screenshot_$timestamp.png")

            FileOutputStream(file).use { out ->
                croppedBitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
            }
            croppedBitmap.recycle()

            capturePromise?.resolve(file.absolutePath)
        } catch (e: Exception) {
            capturePromise?.reject("CAPTURE_ERROR", e.message, e)
        } finally {
            cleanup()
        }
    }

    private fun cleanup() {
        virtualDisplay?.release()
        virtualDisplay = null
        imageReader?.close()
        imageReader = null
        capturePromise = null

        // Stop the foreground service
        val stopIntent = Intent(reactContext, MediaProjectionService::class.java).apply {
            action = MediaProjectionService.ACTION_STOP
        }
        reactContext.startService(stopIntent)
    }
}
