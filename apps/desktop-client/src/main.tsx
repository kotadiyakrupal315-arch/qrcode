import React from "react";
import ReactDOM from "react-dom/client";
import { QRCodeSVG } from "qrcode.react";
import type { InputEventPayload } from "@mirror/protocol";

const SIGNAL_HTTP = import.meta.env.VITE_SIGNAL_HTTP ?? "http://localhost:4000";
const SIGNAL_WS = import.meta.env.VITE_SIGNAL_WS ?? "ws://localhost:4000/ws";

function DesktopApp() {
  const [sessionId, setSessionId] = React.useState("");
  const [token, setToken] = React.useState("");
  const [status, setStatus] = React.useState("Idle");
  const [latencyMs, setLatencyMs] = React.useState<number | null>(null);
  const [qrValue, setQrValue] = React.useState("");
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const dcRef = React.useRef<RTCDataChannel | null>(null);

  async function startSession() {
    setStatus("Creating session...");
    const created = await fetch(`${SIGNAL_HTTP}/api/session/create`, { method: "POST" }).then((r) => r.json());
    setSessionId(created.sessionId);
    setToken(created.mobileToken);
    setQrValue(`${window.location.origin}/mobile?sessionId=${created.sessionId}&token=${encodeURIComponent(created.mobileToken)}`);

    const turnPromise = fetch(`${SIGNAL_HTTP}/api/turn-credentials`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    const ws = new WebSocket(SIGNAL_WS);
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });
    turnPromise.then((turn) => {
      if (turn) {
        pc.setConfiguration({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }, turn]
        });
      }
    });
    pc.ontrack = (event) => {
      if (videoRef.current) videoRef.current.srcObject = event.streams[0];
    };

    const inputDc = pc.createDataChannel("input");
    dcRef.current = inputDc;
    inputDc.onmessage = (ev) => {
      const data = JSON.parse(ev.data);
      if (data.type === "telemetry-pong" && typeof data.sentTs === "number") {
        setLatencyMs(Date.now() - data.sentTs);
      }
    };

    ws.onopen = () => {
      ws.send(JSON.stringify({ event: "join", payload: { sessionId: created.sessionId, token: created.desktopToken, role: "desktop" } }));
      setStatus("Waiting for mobile...");
    };
    ws.onclose = () => setStatus("Disconnected (refresh to reconnect)");

    ws.onmessage = async (msg) => {
      const data = JSON.parse(msg.data);
      if (data.event === "signal" && data.payload?.type === "offer") {
        await pc.setRemoteDescription({ type: "offer", sdp: data.payload.sdp });
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(
          JSON.stringify({
            sessionId: created.sessionId,
            from: "desktop",
            to: "mobile",
            event: "signal",
            payload: { type: "answer", sdp: answer.sdp }
          })
        );
        setStatus("Streaming");
        setInterval(() => {
          if (inputDc.readyState === "open") {
            inputDc.send(JSON.stringify({ type: "telemetry-ping", sentTs: Date.now() }));
          }
        }, 2000);
      }
      if (data.event === "error") {
        setStatus(`Error: ${data.payload?.message ?? "unknown"}`);
      }
      if (data.event === "signal" && data.payload?.type === "ice-candidate" && data.payload.candidate) {
        await pc.addIceCandidate(data.payload.candidate);
      }
    };

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;
      ws.send(
        JSON.stringify({
          sessionId: created.sessionId,
          from: "desktop",
          to: "mobile",
          event: "signal",
          payload: { type: "ice-candidate", candidate: event.candidate }
        })
      );
    };
  }

  function emitInput(eventType: InputEventPayload["eventType"], e: React.MouseEvent | React.KeyboardEvent | WheelEvent, extra?: Partial<InputEventPayload>) {
    if (!dcRef.current || dcRef.current.readyState !== "open") return;
    const rect = videoRef.current?.getBoundingClientRect();
    const payload: InputEventPayload = {
      eventType,
      x: "clientX" in e && rect ? (e.clientX - rect.left) / rect.width : undefined,
      y: "clientY" in e && rect ? (e.clientY - rect.top) / rect.height : undefined,
      key: "key" in e ? e.key : undefined,
      ts: Date.now(),
      ...extra
    };
    dcRef.current.send(JSON.stringify(payload));
  }

  React.useEffect(() => {
    const onWheel = (ev: WheelEvent) => emitInput("scroll", ev, { deltaX: ev.deltaX, deltaY: ev.deltaY });
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <main style={{ padding: 20, fontFamily: "Segoe UI, sans-serif" }}>
      <h2>Realtime Device Mirror (Desktop)</h2>
      <button onClick={startSession}>Start Session</button>
      <p>Status: {status}</p>
      <p>RTT: {latencyMs === null ? "n/a" : `${latencyMs} ms`}</p>
      {qrValue && (
        <>
          <p>Scan QR with phone:</p>
          <QRCodeSVG value={qrValue} size={220} />
        </>
      )}
      <p>Session: {sessionId}</p>
      <p>Token: {token ? "issued" : "none"}</p>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "100%", maxWidth: 420, border: "1px solid #444", borderRadius: 8 }}
        onMouseDown={(e) => emitInput("pointer-down", e)}
        onMouseUp={(e) => emitInput("pointer-up", e)}
        onMouseMove={(e) => emitInput("pointer-move", e)}
        onKeyDown={(e) => emitInput("key-down", e)}
        onKeyUp={(e) => emitInput("key-up", e)}
        tabIndex={0}
      />
    </main>
  );
}

function MobilePage() {
  const [status, setStatus] = React.useState("Idle");
  const params = React.useMemo(() => new URLSearchParams(window.location.search), []);
  const sessionId = params.get("sessionId");
  const token = params.get("token");

  async function startBroadcast() {
    if (!sessionId || !token) {
      setStatus("Missing pairing info");
      return;
    }

    setStatus("Connecting...");
    const ws = new WebSocket(SIGNAL_WS);
    const pc = new RTCPeerConnection();
    const inputDc = pc.createDataChannel("input");

    inputDc.onmessage = (event) => {
      const input = JSON.parse(event.data);
      if (input.type === "telemetry-ping") {
        inputDc.send(JSON.stringify({ type: "telemetry-pong", sentTs: input.sentTs }));
        return;
      }
      console.log("Desktop input:", input);
    };

    ws.onopen = async () => {
      ws.send(JSON.stringify({ event: "join", payload: { sessionId, token, role: "mobile" } }));
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false
      });
      for (const track of stream.getVideoTracks()) {
        const sender = pc.addTrack(track, stream);
        const params = sender.getParameters();
        params.encodings = [{ maxBitrate: 2_000_000, maxFramerate: 30 }];
        await sender.setParameters(params);
      }
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      ws.send(JSON.stringify({ sessionId, from: "mobile", to: "desktop", event: "signal", payload: { type: "offer", sdp: offer.sdp } }));
      setStatus("Broadcasting");
    };

    ws.onmessage = async (message) => {
      const data = JSON.parse(message.data);
      if (data.event === "signal" && data.payload?.type === "answer") {
        await pc.setRemoteDescription({ type: "answer", sdp: data.payload.sdp });
      }
      if (data.event === "signal" && data.payload?.type === "ice-candidate" && data.payload.candidate) {
        await pc.addIceCandidate(data.payload.candidate);
      }
    };

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;
      ws.send(JSON.stringify({ sessionId, from: "mobile", to: "desktop", event: "signal", payload: { type: "ice-candidate", candidate: event.candidate } }));
    };
  }

  return (
    <main style={{ padding: 20, fontFamily: "Segoe UI, sans-serif" }}>
      <h2>Mirror Mobile Publisher</h2>
      <p>Status: {status}</p>
      <button onClick={startBroadcast}>Start Broadcast</button>
      <p>Session: {sessionId ?? "missing"}</p>
    </main>
  );
}

function AppRouter() {
  if (window.location.pathname.startsWith("/mobile")) {
    return <MobilePage />;
  }
  return <DesktopApp />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppRouter />
  </React.StrictMode>
);
