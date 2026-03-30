package com.bugshotapp.logging

import com.facebook.react.bridge.*
import java.io.BufferedReader
import java.io.InputStreamReader

/**
 * LogcatModule — Reads recent logcat entries filtered by app package.
 *
 * JS API:
 *   LogcatModule.getRecentLogs(lineCount: number) -> Promise<Array<{ timestamp, level, tag, message }>>
 *   LogcatModule.clearLogs() -> Promise<void>
 */
class LogcatModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "LogcatModule"

    @ReactMethod
    fun getRecentLogs(lineCount: Int, promise: Promise) {
        try {
            val pid = android.os.Process.myPid()
            val process = Runtime.getRuntime().exec(
                arrayOf("logcat", "-d", "-t", lineCount.toString(), "-v", "time", "--pid=$pid")
            )

            val reader = BufferedReader(InputStreamReader(process.inputStream))
            val logs = Arguments.createArray()

            reader.forEachLine { line ->
                val parsed = parseLogcatLine(line)
                if (parsed != null) {
                    logs.pushMap(parsed)
                }
            }

            reader.close()
            process.waitFor()

            promise.resolve(logs)
        } catch (e: Exception) {
            promise.reject("LOGCAT_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun clearLogs(promise: Promise) {
        try {
            Runtime.getRuntime().exec(arrayOf("logcat", "-c")).waitFor()
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("LOGCAT_CLEAR_ERROR", e.message, e)
        }
    }

    /**
     * Parse a logcat line like:
     * "03-27 09:41:10.123 E/LoginBtn: NullPointerException at LoginFragment.kt:47"
     *
     * Returns a WritableMap with { timestamp, level, tag, message }
     */
    private fun parseLogcatLine(line: String): WritableMap? {
        // Format: "MM-DD HH:MM:SS.mmm L/Tag: Message"
        val regex = Regex("""^(\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}\.\d+)\s+([VDIWEF])/(.+?):\s+(.*)$""")
        val match = regex.matchEntire(line.trim()) ?: return null

        val (timestamp, level, tag, message) = match.destructured
        return Arguments.createMap().apply {
            putString("timestamp", timestamp.trim())
            putString("level", level)
            putString("tag", tag.trim())
            putString("message", message.trim())
        }
    }
}
