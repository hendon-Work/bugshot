package com.bugshotapp.capture

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.MediaRecorder
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.DisplayMetrics
import android.view.WindowManager
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.File
import java.text.SimpleDateFormat
import java.util.*

/**
 * ScreenRecorderModule — Records screen via MediaProjection + MediaRecorder.
 *
 * JS API:
 *   ScreenRecorderModule.startRecording() -> Promise<void>
 *   ScreenRecorderModule.stopRecording() -> Promise<string>  // returns mp4 path
 *   ScreenRecorderModule.isRecording() -> Promise<boolean>
 *
 * Events:
 *   "onRecordingTick" -> { seconds: number }
 */
class ScreenRecorderModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var mediaRecorder: MediaRecorder? = null
    private var virtualDisplay: VirtualDisplay? = null
    private var outputFile: File? = null
    private var recording = false
    private var recordingStartTime = 0L
    private var tickHandler: Handler? = null
    private var tickRunnable: Runnable? = null
    private var stopPromise: Promise? = null

    override fun getName(): String = "ScreenRecorderModule"

    @ReactMethod
    fun startRecording(promise: Promise) {
        if (recording) {
            promise.reject("ALREADY_RECORDING", "Recording is already in progress")
            return
        }

        if (!ScreenCaptureModule.hasPermission) {
            promise.reject("NO_PERMISSION", "MediaProjection permission not granted. Call ScreenCaptureModule.requestPermission() first.")
            return
        }

        try {
            val mediaProjection = MediaProjectionService.mediaProjection
            if (mediaProjection == null) {
                promise.reject("PROJECTION_ERROR", "MediaProjection not available. Start the service first.")
                return
            }

            val wm = reactContext.getSystemService(Context.WINDOW_SERVICE) as WindowManager
            val metrics = DisplayMetrics()
            @Suppress("DEPRECATION")
            wm.defaultDisplay.getRealMetrics(metrics)

            val width = metrics.widthPixels
            val height = metrics.heightPixels
            val density = metrics.densityDpi

            // Create output file
            val timestamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
            val dir = File(reactContext.cacheDir, "bugshot_captures")
            dir.mkdirs()
            outputFile = File(dir, "recording_$timestamp.mp4")

            // Configure MediaRecorder
            mediaRecorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                MediaRecorder(reactContext)
            } else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }

            mediaRecorder?.apply {
                setVideoSource(MediaRecorder.VideoSource.SURFACE)
                setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                setVideoEncoder(MediaRecorder.VideoEncoder.H264)
                setVideoSize(width, height)
                setVideoFrameRate(30)
                setVideoEncodingBitRate(6_000_000)
                setOutputFile(outputFile!!.absolutePath)
                prepare()
            }

            // Create VirtualDisplay
            virtualDisplay = mediaProjection.createVirtualDisplay(
                "BugShotRecording",
                width, height, density,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                mediaRecorder!!.surface,
                null, null
            )

            mediaRecorder?.start()
            recording = true
            recordingStartTime = System.currentTimeMillis()

            startTickTimer()
            promise.resolve(null)
        } catch (e: Exception) {
            cleanupRecording()
            promise.reject("RECORDING_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun stopRecording(promise: Promise) {
        if (!recording) {
            promise.reject("NOT_RECORDING", "No recording in progress")
            return
        }

        try {
            stopTickTimer()
            mediaRecorder?.stop()
            cleanupRecording()

            val path = outputFile?.absolutePath
            promise.resolve(path)
        } catch (e: Exception) {
            cleanupRecording()
            promise.reject("STOP_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun isRecording(promise: Promise) {
        promise.resolve(recording)
    }

    private fun cleanupRecording() {
        recording = false
        mediaRecorder?.release()
        mediaRecorder = null
        virtualDisplay?.release()
        virtualDisplay = null
    }

    private fun startTickTimer() {
        tickHandler = Handler(Looper.getMainLooper())
        tickRunnable = object : Runnable {
            override fun run() {
                if (recording) {
                    val seconds = ((System.currentTimeMillis() - recordingStartTime) / 1000).toInt()
                    val params = Arguments.createMap().apply {
                        putInt("seconds", seconds)
                    }
                    reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                        .emit("onRecordingTick", params)
                    tickHandler?.postDelayed(this, 1000)
                }
            }
        }
        tickHandler?.postDelayed(tickRunnable!!, 1000)
    }

    private fun stopTickTimer() {
        tickRunnable?.let { tickHandler?.removeCallbacks(it) }
        tickHandler = null
        tickRunnable = null
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}
