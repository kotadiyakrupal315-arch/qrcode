# iOS Native Adapter

This module provides iOS streaming via ReplayKit and app-scoped interaction.

## Responsibilities
- Broadcast screen frames with ReplayKit Broadcast Upload Extension.
- Publish stream over WebRTC with low-latency settings.
- Consume control events where platform policy allows.

## Constraints
- System-wide remote control is restricted on iOS for App Store distribution.
- Full device control requires enterprise/MDM workflows and specialized entitlements.

## Next Integration Steps
1. Add `ReplayKit` extension target.
2. Build `WebRtcSender` and ICE management.
3. Add app-level control mapping and safe guardrails.
