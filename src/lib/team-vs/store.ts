import { createFileStore } from "@/lib/team-vs/file-store";
import { createFirestoreStore, firestoreAdminConfigured } from "@/lib/team-vs/firestore-store";
import { createUpstashStore, upstashConfigured } from "@/lib/team-vs/upstash-store";
import type { TeamState, TeamStore } from "@/lib/team-vs/types";

const CLOSED: TeamState = {
    ready: false,
    ryan: 0,
    skull: 0,
    comments: [],
    yourTeam: null,
    message: "Voting opens soon.",
};

function noneStore(): TeamStore {
    return {
        kind: "none",
        ready: false,
        async getState() {
            return CLOSED;
        },
        async vote() {
            return CLOSED;
        },
        async addComment() {
            return { state: CLOSED, error: "Voting opens soon." };
        },
        async deleteComment() {
            return false;
        },
        async listComments() {
            return [];
        },
        async reset() {
            return;
        },
    };
}

export function getTeamStore(): TeamStore {
    if (upstashConfigured()) return createUpstashStore();
    if (firestoreAdminConfigured()) return createFirestoreStore();
    if (!process.env.VERCEL) return createFileStore();
    return noneStore();
}

export function closedState(): TeamState {
    return CLOSED;
}
