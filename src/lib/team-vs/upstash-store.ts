import {
    COMMENT_COOLDOWN_MS,
    COMMENT_HOURLY_CAP,
    COMMENT_LIST_LIMIT,
} from "@/lib/team-vs/constants";
import type { RateRecord, TeamComment, TeamState, TeamStore, VoteRecord } from "@/lib/team-vs/types";

const PREFIX = "teamvs:";

function creds(): { url: string; token: string } | null {
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    if (upstashUrl && upstashToken) {
        return { url: upstashUrl.replace(/\/$/, ""), token: upstashToken };
    }
    const kvUrl = process.env.KV_REST_API_URL?.trim();
    const kvToken = process.env.KV_REST_API_TOKEN?.trim();
    if (kvUrl && kvToken) {
        return { url: kvUrl.replace(/\/$/, ""), token: kvToken };
    }
    return null;
}

async function redis<T>(command: (string | number)[]): Promise<T> {
    const auth = creds();
    if (!auth) throw new Error("Upstash is not configured.");
    const response = await fetch(auth.url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${auth.token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(command),
        cache: "no-store",
    });
    if (!response.ok) {
        throw new Error(`Upstash request failed (${response.status}).`);
    }
    const payload = (await response.json()) as { result: T };
    return payload.result;
}

async function pipeline(commands: (string | number)[][]): Promise<unknown[]> {
    const auth = creds();
    if (!auth) throw new Error("Upstash is not configured.");
    const response = await fetch(`${auth.url}/pipeline`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${auth.token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(commands),
        cache: "no-store",
    });
    if (!response.ok) {
        throw new Error(`Upstash pipeline failed (${response.status}).`);
    }
    const payload = (await response.json()) as { result: unknown }[];
    return payload.map((item) => item.result);
}

function parseJson<T>(value: unknown): T | null {
    if (typeof value !== "string" || !value) return null;
    try {
        return JSON.parse(value) as T;
    } catch {
        return null;
    }
}

async function findVote(visitorHash: string, ipHash: string): Promise<VoteRecord | null> {
    const [byVisitor, ipOwner] = await pipeline([
        ["GET", `${PREFIX}vote:${visitorHash}`],
        ["GET", `${PREFIX}ip:${ipHash}`],
    ]);
    const direct = parseJson<VoteRecord>(byVisitor);
    if (direct) return direct;
    if (typeof ipOwner === "string" && ipOwner) {
        return parseJson<VoteRecord>(await redis(["GET", `${PREFIX}vote:${ipOwner}`]));
    }
    return null;
}

async function readComments(): Promise<TeamComment[]> {
    const rows = (await redis<string[]>(["LRANGE", `${PREFIX}comments`, "0", String(COMMENT_LIST_LIMIT - 1)])) || [];
    return rows.map((row) => parseJson<TeamComment>(row)).filter((row): row is TeamComment => Boolean(row));
}

async function readCounts(): Promise<{ ryan: number; skull: number }> {
    const [ryan, skull] = await pipeline([
        ["GET", `${PREFIX}count:ryan`],
        ["GET", `${PREFIX}count:skull`],
    ]);
    return { ryan: Number(ryan) || 0, skull: Number(skull) || 0 };
}

async function toState(visitorHash: string, ipHash: string): Promise<TeamState> {
    const [counts, comments, vote] = await Promise.all([
        readCounts(),
        readComments(),
        findVote(visitorHash, ipHash),
    ]);
    return {
        ready: true,
        ryan: counts.ryan,
        skull: counts.skull,
        comments,
        yourTeam: vote?.team ?? null,
    };
}

export function upstashConfigured(): boolean {
    return creds() !== null;
}

export function createUpstashStore(): TeamStore {
    return {
        kind: "upstash",
        ready: true,
        getState: toState,
        async vote(team, visitorHash, ipHash) {
            const existing = await findVote(visitorHash, ipHash);
            if (existing?.team === team) return toState(visitorHash, ipHash);
            if (existing) {
                await pipeline([
                    ["DECR", `${PREFIX}count:${existing.team}`],
                    ["DEL", `${PREFIX}vote:${existing.visitorHash}`],
                    ["DEL", `${PREFIX}ip:${existing.ipHash}`],
                ]);
            }
            const record: VoteRecord = {
                team,
                visitorHash,
                ipHash,
                updatedAt: new Date().toISOString(),
            };
            await pipeline([
                ["SET", `${PREFIX}vote:${visitorHash}`, JSON.stringify(record)],
                ["SET", `${PREFIX}ip:${ipHash}`, visitorHash],
                ["INCR", `${PREFIX}count:${team}`],
            ]);
            return toState(visitorHash, ipHash);
        },
        async addComment({ name, body, visitorHash, ipHash }) {
            const vote = await findVote(visitorHash, ipHash);
            if (!vote) {
                return { state: await toState(visitorHash, ipHash), error: "Pick a side before commenting." };
            }
            const now = Date.now();
            const rateKey = `${PREFIX}rate:${visitorHash}`;
            const rate = parseJson<RateRecord>(await redis(["GET", rateKey])) || {
                lastCommentAt: 0,
                hourStartedAt: now,
                hourCount: 0,
            };
            if (now - rate.lastCommentAt < COMMENT_COOLDOWN_MS) {
                return { state: await toState(visitorHash, ipHash), error: "Wait a moment before posting again." };
            }
            if (now - rate.hourStartedAt > 3_600_000) {
                rate.hourStartedAt = now;
                rate.hourCount = 0;
            }
            if (rate.hourCount >= COMMENT_HOURLY_CAP) {
                return { state: await toState(visitorHash, ipHash), error: "Comment limit reached for this hour." };
            }
            const comment: TeamComment = {
                id: `c_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
                name: name || "Reader",
                body,
                team: vote.team,
                createdAt: new Date(now).toISOString(),
            };
            rate.lastCommentAt = now;
            rate.hourCount += 1;
            await pipeline([
                ["LPUSH", `${PREFIX}comments`, JSON.stringify(comment)],
                ["LTRIM", `${PREFIX}comments`, "0", "199"],
                ["SET", `${PREFIX}comment:${comment.id}`, JSON.stringify(comment)],
                ["SET", rateKey, JSON.stringify(rate)],
            ]);
            return { state: await toState(visitorHash, ipHash) };
        },
        async deleteComment(id) {
            const raw = await redis<string | null>(["GET", `${PREFIX}comment:${id}`]);
            if (!raw) return false;
            await pipeline([
                ["LREM", `${PREFIX}comments`, "0", raw],
                ["DEL", `${PREFIX}comment:${id}`],
            ]);
            return true;
        },
        async listComments() {
            return readComments();
        },
        async reset() {
            const comments = (await redis<string[]>(["LRANGE", `${PREFIX}comments`, "0", "199"])) || [];
            const ids = comments
                .map((row) => parseJson<TeamComment>(row)?.id)
                .filter((id): id is string => Boolean(id));
            const voteKeys = (await redis<string[]>(["KEYS", `${PREFIX}vote:*`])) || [];
            const ipKeys = (await redis<string[]>(["KEYS", `${PREFIX}ip:*`])) || [];
            const rateKeys = (await redis<string[]>(["KEYS", `${PREFIX}rate:*`])) || [];
            const commentKeys = ids.map((id) => `${PREFIX}comment:${id}`);
            const toDelete = [
                `${PREFIX}count:ryan`,
                `${PREFIX}count:skull`,
                `${PREFIX}comments`,
                ...voteKeys,
                ...ipKeys,
                ...rateKeys,
                ...commentKeys,
            ];
            if (toDelete.length) await redis(["DEL", ...toDelete]);
        },
    };
}
