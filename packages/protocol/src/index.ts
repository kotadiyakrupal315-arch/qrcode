import { z } from "zod";

export const SessionCreateResponseSchema = z.object({
  sessionId: z.string(),
  desktopToken: z.string(),
  mobileToken: z.string(),
  expiresAt: z.string(),
  signalingUrl: z.string().url()
});

export const SessionJoinRequestSchema = z.object({
  sessionId: z.string(),
  token: z.string(),
  role: z.enum(["desktop", "mobile"])
});

export const IceCandidateSchema = z.object({
  candidate: z.string(),
  sdpMid: z.string().nullable().optional(),
  sdpMLineIndex: z.number().nullable().optional()
});

export const SignalPayloadSchema = z.object({
  type: z.enum(["offer", "answer", "ice-candidate"]),
  sdp: z.string().optional(),
  candidate: IceCandidateSchema.optional()
});

export const InputEventSchema = z.object({
  eventType: z.enum(["pointer-down", "pointer-up", "pointer-move", "scroll", "key-down", "key-up", "text-input"]),
  x: z.number().optional(),
  y: z.number().optional(),
  deltaX: z.number().optional(),
  deltaY: z.number().optional(),
  key: z.string().optional(),
  text: z.string().optional(),
  ts: z.number()
});

export const DeviceStateEventSchema = z.object({
  kind: z.enum(["orientation", "resolution", "app-state"]),
  value: z.record(z.any()),
  ts: z.number()
});

export const SignalingEnvelopeSchema = z.object({
  sessionId: z.string(),
  from: z.enum(["desktop", "mobile", "server"]),
  to: z.enum(["desktop", "mobile", "server"]),
  event: z.enum(["session-joined", "signal", "input", "device-state", "error", "ping", "pong", "reconnect-hint"]),
  payload: z.unknown()
});

export type SessionCreateResponse = z.infer<typeof SessionCreateResponseSchema>;
export type SessionJoinRequest = z.infer<typeof SessionJoinRequestSchema>;
export type SignalPayload = z.infer<typeof SignalPayloadSchema>;
export type InputEventPayload = z.infer<typeof InputEventSchema>;
export type DeviceStatePayload = z.infer<typeof DeviceStateEventSchema>;
export type SignalingEnvelope = z.infer<typeof SignalingEnvelopeSchema>;
