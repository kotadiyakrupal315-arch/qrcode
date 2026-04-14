import "dotenv/config";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { createServer } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";
import { SessionJoinRequestSchema, SignalingEnvelopeSchema } from "@mirror/protocol";

type Role = "desktop" | "mobile";

type Session = {
  sessionId: string;
  expiresAtMs: number;
  createdAtMs: number;
  desktop?: WebSocket;
  mobile?: WebSocket;
};

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

const sessions = new Map<string, Session>();
const usedJti = new Set<string>();
const jwtSecret = process.env.JWT_SECRET ?? "dev-secret-change-me";
const port = Number(process.env.PORT ?? 4000);
const host = process.env.PUBLIC_HOST ?? `http://localhost:${port}`;

const metrics = {
  sessionCreated: 0,
  sessionJoined: 0,
  socketConnected: 0,
  socketDisconnected: 0,
  relayedMessages: 0
};

function createPairingToken(sessionId: string, role: Role): string {
  const jti = nanoid(12);
  return jwt.sign(
    {
      sid: sessionId,
      role,
      nonce: nanoid(12)
    },
    jwtSecret,
    { expiresIn: "60s", jwtid: jti }
  );
}

function verifyPairingToken(token: string, expectedSid: string, role: Role): boolean {
  try {
    const payload = jwt.verify(token, jwtSecret) as { sid: string; role: Role; jti?: string };
    if (!payload.jti || usedJti.has(payload.jti)) return false;
    const ok = payload.sid === expectedSid && payload.role === role;
    if (ok) usedJti.add(payload.jti);
    return ok;
  } catch {
    return false;
  }
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, metrics, activeSessions: sessions.size });
});

app.post("/api/session/create", (_req, res) => {
  const sessionId = nanoid(16);
  const expiresAtMs = Date.now() + 180_000;
  sessions.set(sessionId, {
    sessionId,
    createdAtMs: Date.now(),
    expiresAtMs
  });

  metrics.sessionCreated += 1;
  res.json({
    sessionId,
    desktopToken: createPairingToken(sessionId, "desktop"),
    mobileToken: createPairingToken(sessionId, "mobile"),
    expiresAt: new Date(expiresAtMs).toISOString(),
    signalingUrl: `${host.replace("http", "ws")}/ws`
  });
});

app.get("/api/turn-credentials", (_req, res) => {
  res.json({
    urls: [process.env.TURN_URL ?? "turn:turn.example.com:5349?transport=tcp"],
    username: process.env.TURN_USERNAME ?? "demo-user",
    credential: process.env.TURN_PASSWORD ?? "demo-password"
  });
});

wss.on("connection", (ws) => {
  metrics.socketConnected += 1;
  let sessionId = "";
  let role: Role | undefined;

  ws.on("message", (raw) => {
    try {
      const parsed = JSON.parse(raw.toString());

      if (parsed?.event === "join") {
        const body = SessionJoinRequestSchema.parse(parsed.payload);
        if (!verifyPairingToken(body.token, body.sessionId, body.role)) {
          ws.send(JSON.stringify({ event: "error", payload: { message: "Invalid token" } }));
          ws.close();
          return;
        }

        const session = sessions.get(body.sessionId);
        if (!session || Date.now() > session.expiresAtMs) {
          ws.send(JSON.stringify({ event: "error", payload: { message: "Session expired" } }));
          ws.close();
          return;
        }

        sessionId = body.sessionId;
        role = body.role;
        session[role] = ws;
        metrics.sessionJoined += 1;
        ws.send(JSON.stringify({ event: "session-joined", payload: { sessionId, role } }));

        const counterpart = role === "desktop" ? session.mobile : session.desktop;
        counterpart?.send(JSON.stringify({ event: "session-joined", payload: { sessionId, role: role === "desktop" ? "mobile" : "desktop" } }));
        return;
      }

      const envelope = SignalingEnvelopeSchema.parse(parsed);
      const session = sessions.get(envelope.sessionId);
      if (!session) {
        ws.send(JSON.stringify({ event: "error", payload: { message: "Unknown session" } }));
        return;
      }

      const target = envelope.to === "desktop" ? session.desktop : session.mobile;
      if (!target) {
        ws.send(
          JSON.stringify({
            event: "reconnect-hint",
            payload: { message: `${envelope.to} is offline. Keep session open and retry.` }
          })
        );
        return;
      }
      target.send(JSON.stringify(envelope));
      metrics.relayedMessages += 1;
    } catch (error) {
      ws.send(JSON.stringify({ event: "error", payload: { message: (error as Error).message } }));
    }
  });

  ws.on("close", () => {
    metrics.socketDisconnected += 1;
    if (!sessionId || !role) return;
    const session = sessions.get(sessionId);
    if (!session) return;
    if (role === "desktop") delete session.desktop;
    if (role === "mobile") delete session.mobile;
    if (!session.desktop && !session.mobile) sessions.delete(sessionId);
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [id, s] of sessions.entries()) {
    if (now > s.expiresAtMs + 10 * 60_000) sessions.delete(id);
  }
}, 30_000);

server.listen(port, () => {
  console.log(`signaling server running on :${port}`);
});
