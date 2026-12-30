import { clientIp, hashValue, visitorIdFromRequest } from "@/lib/team-vs/identity";
import { jsonState } from "@/lib/team-vs/http";
import { getTeamStore } from "@/lib/team-vs/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
    const visitorId = visitorIdFromRequest(request);
    const store = getTeamStore();
    try {
        const state = await store.getState(hashValue(visitorId), hashValue(clientIp(request)));
        return jsonState(state, visitorId);
    } catch {
        return jsonState(
            { ready: false, ryan: 0, skull: 0, comments: [], yourTeam: null, message: "Voting opens soon." },
            visitorId,
        );
    }
}
