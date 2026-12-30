import { filterCommentInput } from "@/lib/team-vs/filter";
import { jsonError, jsonState } from "@/lib/team-vs/http";
import { clientIp, hashValue, visitorIdFromRequest } from "@/lib/team-vs/identity";
import { getTeamStore } from "@/lib/team-vs/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
    let body: { name?: unknown; comment?: unknown; website?: unknown; visitorId?: unknown } = {};
    try {
        body = (await request.json()) as typeof body;
    } catch {
        body = {};
    }
    const visitorId = visitorIdFromRequest(request, body.visitorId);
    const filtered = filterCommentInput(body.name, body.comment, body.website);
    if (!filtered.ok) {
        return jsonError(filtered.error, visitorId);
    }
    const store = getTeamStore();
    if (!store.ready) {
        return jsonError("Voting opens soon.", visitorId, 503);
    }
    try {
        const result = await store.addComment({
            name: filtered.name,
            body: filtered.body,
            team: "ryan",
            visitorHash: hashValue(visitorId),
            ipHash: hashValue(clientIp(request)),
        });
        if (result.error) return jsonError(result.error, visitorId);
        return jsonState(result.state, visitorId);
    } catch {
        return jsonError("Voting opens soon.", visitorId, 503);
    }
}
