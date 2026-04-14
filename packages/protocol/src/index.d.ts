import { z } from "zod";
export declare const SessionCreateResponseSchema: z.ZodObject<{
    sessionId: z.ZodString;
    token: z.ZodString;
    expiresAt: z.ZodString;
    signalingUrl: z.ZodString;
}, "strip", z.ZodTypeAny, {
    sessionId: string;
    token: string;
    expiresAt: string;
    signalingUrl: string;
}, {
    sessionId: string;
    token: string;
    expiresAt: string;
    signalingUrl: string;
}>;
export declare const SessionJoinRequestSchema: z.ZodObject<{
    sessionId: z.ZodString;
    token: z.ZodString;
    role: z.ZodEnum<["desktop", "mobile"]>;
}, "strip", z.ZodTypeAny, {
    sessionId: string;
    token: string;
    role: "desktop" | "mobile";
}, {
    sessionId: string;
    token: string;
    role: "desktop" | "mobile";
}>;
export declare const IceCandidateSchema: z.ZodObject<{
    candidate: z.ZodString;
    sdpMid: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sdpMLineIndex: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    candidate: string;
    sdpMid?: string | null | undefined;
    sdpMLineIndex?: number | null | undefined;
}, {
    candidate: string;
    sdpMid?: string | null | undefined;
    sdpMLineIndex?: number | null | undefined;
}>;
export declare const SignalPayloadSchema: z.ZodObject<{
    type: z.ZodEnum<["offer", "answer", "ice-candidate"]>;
    sdp: z.ZodOptional<z.ZodString>;
    candidate: z.ZodOptional<z.ZodObject<{
        candidate: z.ZodString;
        sdpMid: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sdpMLineIndex: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, "strip", z.ZodTypeAny, {
        candidate: string;
        sdpMid?: string | null | undefined;
        sdpMLineIndex?: number | null | undefined;
    }, {
        candidate: string;
        sdpMid?: string | null | undefined;
        sdpMLineIndex?: number | null | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    type: "offer" | "answer" | "ice-candidate";
    candidate?: {
        candidate: string;
        sdpMid?: string | null | undefined;
        sdpMLineIndex?: number | null | undefined;
    } | undefined;
    sdp?: string | undefined;
}, {
    type: "offer" | "answer" | "ice-candidate";
    candidate?: {
        candidate: string;
        sdpMid?: string | null | undefined;
        sdpMLineIndex?: number | null | undefined;
    } | undefined;
    sdp?: string | undefined;
}>;
export declare const InputEventSchema: z.ZodObject<{
    eventType: z.ZodEnum<["pointer-down", "pointer-up", "pointer-move", "scroll", "key-down", "key-up", "text-input"]>;
    x: z.ZodOptional<z.ZodNumber>;
    y: z.ZodOptional<z.ZodNumber>;
    deltaX: z.ZodOptional<z.ZodNumber>;
    deltaY: z.ZodOptional<z.ZodNumber>;
    key: z.ZodOptional<z.ZodString>;
    text: z.ZodOptional<z.ZodString>;
    ts: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    eventType: "pointer-down" | "pointer-up" | "pointer-move" | "scroll" | "key-down" | "key-up" | "text-input";
    ts: number;
    x?: number | undefined;
    y?: number | undefined;
    deltaX?: number | undefined;
    deltaY?: number | undefined;
    key?: string | undefined;
    text?: string | undefined;
}, {
    eventType: "pointer-down" | "pointer-up" | "pointer-move" | "scroll" | "key-down" | "key-up" | "text-input";
    ts: number;
    x?: number | undefined;
    y?: number | undefined;
    deltaX?: number | undefined;
    deltaY?: number | undefined;
    key?: string | undefined;
    text?: string | undefined;
}>;
export declare const DeviceStateEventSchema: z.ZodObject<{
    kind: z.ZodEnum<["orientation", "resolution", "app-state"]>;
    value: z.ZodRecord<z.ZodString, z.ZodAny>;
    ts: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    value: Record<string, any>;
    ts: number;
    kind: "orientation" | "resolution" | "app-state";
}, {
    value: Record<string, any>;
    ts: number;
    kind: "orientation" | "resolution" | "app-state";
}>;
export declare const SignalingEnvelopeSchema: z.ZodObject<{
    sessionId: z.ZodString;
    from: z.ZodEnum<["desktop", "mobile", "server"]>;
    to: z.ZodEnum<["desktop", "mobile", "server"]>;
    event: z.ZodEnum<["session-joined", "signal", "input", "device-state", "error", "ping", "pong", "reconnect-hint"]>;
    payload: z.ZodUnknown;
}, "strip", z.ZodTypeAny, {
    sessionId: string;
    from: "desktop" | "mobile" | "server";
    to: "desktop" | "mobile" | "server";
    event: "session-joined" | "signal" | "input" | "device-state" | "error" | "ping" | "pong" | "reconnect-hint";
    payload?: unknown;
}, {
    sessionId: string;
    from: "desktop" | "mobile" | "server";
    to: "desktop" | "mobile" | "server";
    event: "session-joined" | "signal" | "input" | "device-state" | "error" | "ping" | "pong" | "reconnect-hint";
    payload?: unknown;
}>;
export type SessionCreateResponse = z.infer<typeof SessionCreateResponseSchema>;
export type SessionJoinRequest = z.infer<typeof SessionJoinRequestSchema>;
export type SignalPayload = z.infer<typeof SignalPayloadSchema>;
export type InputEventPayload = z.infer<typeof InputEventSchema>;
export type DeviceStatePayload = z.infer<typeof DeviceStateEventSchema>;
export type SignalingEnvelope = z.infer<typeof SignalingEnvelopeSchema>;
