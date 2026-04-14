package com.mirror

import org.json.JSONObject

class ControlChannelHandler(
    private val mapper: CoordinateMapper,
    private val injector: InputInjector
) {
    fun onInputMessage(raw: String, metrics: ScreenMetrics) {
        val json = JSONObject(raw)
        val eventType = json.getString("eventType")
        val normX = if (json.has("x")) json.getDouble("x").toFloat() else null
        val normY = if (json.has("y")) json.getDouble("y").toFloat() else null
        val mapped = mapper.denormalize(normX, normY, metrics)

        injector.apply(
            NormalizedInputEvent(
                eventType = eventType,
                x = mapped?.first,
                y = mapped?.second,
                key = if (json.has("key")) json.getString("key") else null,
                deltaX = if (json.has("deltaX")) json.getDouble("deltaX").toFloat() else null,
                deltaY = if (json.has("deltaY")) json.getDouble("deltaY").toFloat() else null,
                text = if (json.has("text")) json.getString("text") else null
            )
        )
    }
}
