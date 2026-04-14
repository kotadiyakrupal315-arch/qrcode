package com.mirror

data class ScreenMetrics(
    val widthPx: Int,
    val heightPx: Int,
    val rotation: Int
)

class CoordinateMapper {
    fun denormalize(x: Float?, y: Float?, metrics: ScreenMetrics): Pair<Float, Float>? {
        if (x == null || y == null) return null
        val clampedX = x.coerceIn(0f, 1f)
        val clampedY = y.coerceIn(0f, 1f)
        return Pair(clampedX * metrics.widthPx, clampedY * metrics.heightPx)
    }
}
