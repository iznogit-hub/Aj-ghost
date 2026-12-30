import { isTeamId } from "@/lib/team-vs/constants";
import { jsonError, jsonState } from "@/lib/team-vs/http";
import { clientIp, hashValue, visitorIdFromRequest } from "@/lib/team-vs/identity";
import { getTeamStore } from "@/lib/team-vs/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
    let body: { team?: unknown; visitorId?: unknown } = {};
    try {
        body = (await request.json()) as { team?: unknown; visitorId?: unknown };
    } catch {
        body = {};
    }
    const visitorId = visitorIdFromRequest(request, body.visitorId);
    if (!isTeamId(body.team)) {
        return jsonError("Pick #TeamRyan or #TeamSkull.", visitorId);
    }
    const store = getTeamStore();
    if (!store.ready) {
        return jsonState(
            { ready: false, ryan: 0, skull: 0, comments: [], yourTeam: null, message: "Voting opens soon." },
            visitorId,
        );
    }
    try {
        const state = await store.vote(body.team, hashValue(visitorId), hashValue(clientIp(request)));
        return jsonState(state, visitorId);
    } catch {
        return jsonError("Voting opens soon.", visitorId, 503);
    }
}
