# Android Native Adapter

This module is the production path for full-device mirroring and control.

## Responsibilities
- Capture device screen via `MediaProjection`.
- Encode and publish video with WebRTC native APIs.
- Apply inbound input events (touch, key, scroll) through accessibility/input bridge.
- Send device-state events (orientation, app foreground/background).

## Next Integration Steps
1. Implement `MirrorForegroundService` with a persistent notification.
2. Create `WebRtcPublisher` to push encoded stream.
3. Build `InputInjector` with strict permission checks.
4. Expose bridge API to shared signaling protocol.
