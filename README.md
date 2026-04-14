# Realtime Device Mirroring

Hybrid real-time mirroring stack with:
- WebRTC media channel (mobile -> desktop)
- WebRTC data channel (bidirectional control + telemetry)
- Secure WebSocket signaling + QR-based pairing tokens

## Project Layout
- `apps/signaling-server`: session creation, signed QR tokens, signaling relay, TURN credentials API
- `apps/desktop-client`: desktop viewer, QR generation, remote input capture
- `apps/mobile-client`: browser fallback publisher and native adapter stubs
- `packages/protocol`: shared schemas/contracts

## Quick Start
1. Install dependencies:
   - `npm install`
2. Start signaling server:
   - `npm run dev -w @mirror/signaling-server`
3. Start desktop client:
   - `npm run dev -w @mirror/desktop-client`
4. Start mobile client:
   - `npm run dev -w @mirror/mobile-client`
5. On desktop, click **Start Session** and scan displayed QR with phone browser.

## Security
- Pairing token is JWT-signed, short-lived (60s), and single-use (`jti` replay protection).
- Signaling is designed for `wss`/TLS deployments.
- Media/control use WebRTC DTLS/SRTP.

## Platform Notes
- Browser path is a rapid fallback and not full OS-level device control.
- Android native adapter files provide the production path for full input injection.
- iOS implementation uses ReplayKit and app-scoped control per platform rules.
