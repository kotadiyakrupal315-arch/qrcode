package com.mirror

data class NormalizedInputEvent(
    val eventType: String,
    val x: Float?,
    val y: Float?,
    val key: String?,
    val deltaX: Float?,
    val deltaY: Float?,
    val text: String?
)

class InputInjector {
    fun apply(event: NormalizedInputEvent) {
        when (event.eventType) {
            "pointer-down" -> dispatchTouch("down", event.x, event.y)
            "pointer-up" -> dispatchTouch("up", event.x, event.y)
            "pointer-move" -> dispatchTouch("move", event.x, event.y)
            "scroll" -> dispatchScroll(event.deltaX, event.deltaY)
            "key-down", "key-up" -> dispatchKey(event.key)
            "text-input" -> dispatchText(event.text)
        }
    }

    private fun dispatchTouch(action: String, x: Float?, y: Float?) {
        // TODO: route to AccessibilityService or InputManager injection bridge.
    }

    private fun dispatchScroll(deltaX: Float?, deltaY: Float?) {
        // TODO: implement synthetic scroll events for focused window.
    }

    private fun dispatchKey(key: String?) {
        // TODO: implement key event injection and IME-aware handling.
    }

    private fun dispatchText(text: String?) {
        // TODO: use active input connection for UTF-8 text insertion.
    }
}
