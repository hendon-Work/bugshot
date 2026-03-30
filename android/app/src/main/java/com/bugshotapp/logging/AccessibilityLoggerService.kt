package com.bugshotapp.logging

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.view.accessibility.AccessibilityEvent
import java.text.SimpleDateFormat
import java.util.*
import java.util.concurrent.ConcurrentLinkedDeque

/**
 * AccessibilityLoggerService — Captures touch/input events for repro step recording.
 *
 * Records TYPE_VIEW_CLICKED, TYPE_VIEW_TEXT_CHANGED, TYPE_VIEW_SCROLLED,
 * TYPE_WINDOW_STATE_CHANGED events with timestamp, action type, and target info.
 */
class AccessibilityLoggerService : AccessibilityService() {

    companion object {
        // Circular buffer of recent events (max 200)
        val recentEvents = ConcurrentLinkedDeque<ReproEvent>()
        private const val MAX_EVENTS = 200
        var isRunning = false
            private set
    }

    data class ReproEvent(
        val timestamp: String,
        val action: String,     // "tap", "input", "scroll", "launch", "error"
        val target: String,
        val packageName: String
    )

    private val dateFormat = SimpleDateFormat("HH:mm:ss", Locale.getDefault())

    override fun onServiceConnected() {
        super.onServiceConnected()
        isRunning = true

        serviceInfo = AccessibilityServiceInfo().apply {
            eventTypes = AccessibilityEvent.TYPE_VIEW_CLICKED or
                AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED or
                AccessibilityEvent.TYPE_VIEW_SCROLLED or
                AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
            feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
            notificationTimeout = 100
            flags = AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS or
                AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        event ?: return

        val timestamp = dateFormat.format(Date())
        val pkg = event.packageName?.toString() ?: "unknown"

        val (action, target) = when (event.eventType) {
            AccessibilityEvent.TYPE_VIEW_CLICKED -> {
                val viewId = event.source?.viewIdResourceName?.substringAfterLast("/") ?: ""
                val text = event.text?.joinToString("") ?: ""
                val className = event.className?.toString()?.substringAfterLast(".") ?: ""
                val targetDesc = buildString {
                    if (text.isNotBlank()) append(text)
                    else if (viewId.isNotBlank()) append(viewId)
                    else append(className)
                }
                "tap" to targetDesc
            }
            AccessibilityEvent.TYPE_VIEW_TEXT_CHANGED -> {
                val viewId = event.source?.viewIdResourceName?.substringAfterLast("/") ?: "input"
                val text = event.text?.joinToString("") ?: ""
                val maskedText = if (text.length > 20) text.take(20) + "..." else text
                "input" to "$viewId → '$maskedText'"
            }
            AccessibilityEvent.TYPE_VIEW_SCROLLED -> {
                val className = event.className?.toString()?.substringAfterLast(".") ?: "View"
                val direction = if ((event.scrollY ?: 0) > 0) "↓" else "↑"
                "scroll" to "$className $direction"
            }
            AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED -> {
                val className = event.className?.toString()?.substringAfterLast(".") ?: ""
                "launch" to className
            }
            else -> return
        }

        addEvent(ReproEvent(timestamp, action, target, pkg))

        // Recycle the source node
        event.source?.recycle()
    }

    private fun addEvent(event: ReproEvent) {
        recentEvents.addLast(event)
        while (recentEvents.size > MAX_EVENTS) {
            recentEvents.pollFirst()
        }
    }

    override fun onInterrupt() {
        isRunning = false
    }

    override fun onDestroy() {
        super.onDestroy()
        isRunning = false
    }
}
