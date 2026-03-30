package com.bugshotapp.overlay

import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.LinearGradient
import android.graphics.Shader
import android.content.Context

/**
 * OverlayService — Draws a draggable floating action button (FAB) on top of all apps
 * using WindowManager with TYPE_APPLICATION_OVERLAY.
 */
class OverlayService : Service() {

    private var windowManager: WindowManager? = null
    private var floatingView: View? = null
    private var layoutParams: WindowManager.LayoutParams? = null

    // Drag state
    private var initialX = 0
    private var initialY = 0
    private var initialTouchX = 0f
    private var initialTouchY = 0f
    private var isDragging = false

    companion object {
        const val FAB_SIZE = 56
        private const val DRAG_THRESHOLD = 10

        var onFabClick: (() -> Unit)? = null
        var isShowing = false
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "SHOW" -> showOverlay()
            "HIDE" -> hideOverlay()
            "TOGGLE_MENU" -> onFabClick?.invoke()
        }
        return START_STICKY
    }

    private fun showOverlay() {
        if (floatingView != null) return

        val fabSizePx = (FAB_SIZE * resources.displayMetrics.density).toInt()

        floatingView = FabView(this, fabSizePx)

        val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        layoutParams = WindowManager.LayoutParams(
            fabSizePx,
            fabSizePx,
            type,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = resources.displayMetrics.widthPixels - fabSizePx - (16 * resources.displayMetrics.density).toInt()
            y = (resources.displayMetrics.heightPixels * 0.6).toInt()
        }

        floatingView?.setOnTouchListener(createTouchListener())

        windowManager?.addView(floatingView, layoutParams)
        isShowing = true
    }

    private fun hideOverlay() {
        floatingView?.let {
            windowManager?.removeView(it)
            floatingView = null
        }
        isShowing = false
    }

    private fun createTouchListener(): View.OnTouchListener {
        return View.OnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    isDragging = false
                    initialX = layoutParams?.x ?: 0
                    initialY = layoutParams?.y ?: 0
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (event.rawX - initialTouchX).toInt()
                    val dy = (event.rawY - initialTouchY).toInt()

                    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
                        isDragging = true
                    }

                    layoutParams?.x = initialX + dx
                    layoutParams?.y = initialY + dy

                    floatingView?.let {
                        windowManager?.updateViewLayout(it, layoutParams)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!isDragging) {
                        onFabClick?.invoke()
                    }
                    true
                }
                else -> false
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        hideOverlay()
    }
}

/**
 * Custom View that draws the gradient FAB circle with BugShot icon.
 */
class FabView(context: Context, private val sizePx: Int) : View(context) {

    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val iconPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = 0xFFFFFFFF.toInt()
        strokeWidth = 2.5f * resources.displayMetrics.density
        strokeCap = Paint.Cap.ROUND
        style = Paint.Style.STROKE
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = sizePx / 2f
        val cy = sizePx / 2f
        val radius = sizePx / 2f

        // Gradient background: #6D5DD3 → #A78BFA
        paint.shader = LinearGradient(
            0f, 0f, sizePx.toFloat(), sizePx.toFloat(),
            0xFF6D5DD3.toInt(), 0xFFA78BFA.toInt(),
            Shader.TileMode.CLAMP
        )
        canvas.drawCircle(cx, cy, radius, paint)

        // Draw arrow-expand icon
        val scale = sizePx / 56f
        val s = 6f * scale
        val e = 18f * scale
        val off = 19f * scale
        // Top-right arrows
        drawArrowLine(canvas, off, s, off, off - 2 * scale)
        drawArrowLine(canvas, sizePx - s, off, sizePx - off + 2 * scale, off)
        // Bottom-left arrows
        drawArrowLine(canvas, s, sizePx - off, off - 2 * scale, sizePx - off)
        drawArrowLine(canvas, off, sizePx - s, off, sizePx - off + 2 * scale)
    }

    private fun drawArrowLine(canvas: Canvas, x1: Float, y1: Float, x2: Float, y2: Float) {
        canvas.drawLine(x1, y1, x2, y2, iconPaint)
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        setMeasuredDimension(sizePx, sizePx)
    }
}
