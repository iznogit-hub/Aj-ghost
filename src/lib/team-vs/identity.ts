import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { VISITOR_COOKIE } from "@/lib/team-vs/constants";

export function newVisitorId(): string {
    return randomBytes(16).toString("hex");
}

export function readCookie(header: string | null, name: string): string | null {
    if (!header) return null;
    for (const part of header.split(";")) {
        const [key, ...rest] = part.trim().split("=");
        if (key === name) return decodeURIComponent(rest.join("="));
    }
    return null;
}

export function visitorIdFromRequest(request: Request, bodyVisitorId?: unknown): string {
    const cookieId = readCookie(request.headers.get("cookie"), VISITOR_COOKIE);
    if (cookieId && /^[a-f0-9]{32}$/.test(cookieId)) return cookieId;
    if (typeof bodyVisitorId === "string" && /^[a-f0-9]{32}$/.test(bodyVisitorId)) return bodyVisitorId;
    return newVisitorId();
}

export function clientIp(request: Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
    return request.headers.get("x-real-ip") || request.headers.get("x-vercel-forwarded-for") || "unknown";
}

export function hashValue(value: string): string {
    const salt = process.env.TEAM_VS_VOTE_SALT || "ajghost-team-vs";
    return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

export function visitorCookie(id: string): string {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return `${VISITOR_COOKIE}=${id}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly${secure}`;
}

export function adminKeyConfigured(): boolean {
    return Boolean(process.env.TEAM_VS_ADMIN_KEY && process.env.TEAM_VS_ADMIN_KEY.length >= 8);
}

export function adminKeyMatches(provided: unknown): boolean {
    const expected = process.env.TEAM_VS_ADMIN_KEY || "";
    if (!expected || typeof provided !== "string") return false;
    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
}
