import { NextResponse } from "next/server";
import { adminKeyConfigured, adminKeyMatches } from "@/lib/team-vs/identity";
import { getTeamStore } from "@/lib/team-vs/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function keyFrom(request: Request, body?: { key?: unknown }): unknown {
    const header = request.headers.get("x-team-vs-admin");
    if (header) return header;
    const auth = request.headers.get("authorization");
    if (auth?.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
    return body?.key;
}

export async function GET(request: Request) {
    if (!adminKeyConfigured() || !adminKeyMatches(keyFrom(request))) {
        return NextResponse.json({ ok: false, error: "Admin key required." }, { status: 401 });
    }
    const store = getTeamStore();
    const comments = await store.listComments();
    return NextResponse.json(
        { ok: true, ready: store.ready, comments },
        { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } },
    );
}

export async function POST(request: Request) {
    let body: { key?: unknown; id?: unknown; reset?: unknown } = {};
    try {
        body = (await request.json()) as typeof body;
    } catch {
        body = {};
    }
    if (!adminKeyConfigured() || !adminKeyMatches(keyFrom(request, body))) {
        return NextResponse.json({ ok: false, error: "Admin key required." }, { status: 401 });
    }
    const store = getTeamStore();
    if (body.reset === true) {
        await store.reset();
        return NextResponse.json(
            { ok: true, reset: true, comments: [] },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    }
    if (typeof body.id !== "string" || !body.id) {
        return NextResponse.json({ ok: false, error: "Comment id required." }, { status: 400 });
    }
    const deleted = await store.deleteComment(body.id);
    const comments = await store.listComments();
    return NextResponse.json(
        { ok: deleted, comments, error: deleted ? undefined : "Comment not found." },
        { status: deleted ? 200 : 404, headers: { "Cache-Control": "private, no-store" } },
    );
}
