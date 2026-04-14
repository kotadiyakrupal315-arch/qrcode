const SIGNAL_WS = import.meta.env.VITE_SIGNAL_WS ?? "ws://localhost:4000/ws";

const params = new URLSearchParams(window.location.search);
const sessionId = params.get("sessionId");
const token = params.get("token");
const statusEl = document.getElementById("status")!;
const startButton = document.getElementById("start") as HTMLButtonElement;

function setStatus(value: string) {
  statusEl.textContent = value;
}

startButton.onclick = async () => {
  if (!sessionId || !token) {
    setStatus("Missing pairing info from QR");
    return;
  }
  setStatus("Opening signaling...");

  const ws = new WebSocket(SIGNAL_WS);
  const pc = new RTCPeerConnection();

  const inputDc = pc.createDataChannel("input");
  inputDc.onmessage = (event) => {
    const input = JSON.parse(event.data);
    if (input.type === "telemetry-ping") {
      inputDc.send(JSON.stringify({ type: "telemetry-pong", sentTs: input.sentTs }));
      return;
    }
    console.log("Remote input event:", input);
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

  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "failed" || pc.connectionState === "disconnected") {
      setStatus("Peer connection lost, retrying...");
      pc.restartIce();
    }
  };
};
