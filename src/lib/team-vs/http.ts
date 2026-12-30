import { NextResponse } from "next/server";
import { visitorCookie } from "@/lib/team-vs/identity";
import type { TeamState } from "@/lib/team-vs/types";

export function jsonState(state: TeamState, visitorId: string, status = 200, extra?: Record<string, unknown>) {
    const response = NextResponse.json({ ...state, ...extra }, { status });
    response.headers.set("Set-Cookie", visitorCookie(visitorId));
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex");
    return response;
}

export function jsonError(error: string, visitorId: string, status = 400) {
    const response = NextResponse.json({ ok: false, error }, { status });
    response.headers.set("Set-Cookie", visitorCookie(visitorId));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
}
