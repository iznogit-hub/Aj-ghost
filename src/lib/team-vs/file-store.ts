import fs from "node:fs";
import path from "node:path";
import {
    COMMENT_COOLDOWN_MS,
    COMMENT_HOURLY_CAP,
    COMMENT_LIST_LIMIT,
} from "@/lib/team-vs/constants";
import type { RateRecord, TeamComment, TeamState, TeamStore, VoteRecord } from "@/lib/team-vs/types";

type FileShape = {
    ryan: number;
    skull: number;
    votes: Record<string, VoteRecord>;
    comments: TeamComment[];
    rates: Record<string, RateRecord>;
};

function storePath(): string {
    return path.join(process.cwd(), ".data", "team-vs.json");
}

function empty(): FileShape {
    return { ryan: 0, skull: 0, votes: {}, comments: [], rates: {} };
}

function read(): FileShape {
    try {
        const raw = fs.readFileSync(storePath(), "utf8");
        const parsed = JSON.parse(raw) as FileShape;
        return {
            ryan: Number(parsed.ryan) || 0,
            skull: Number(parsed.skull) || 0,
            votes: parsed.votes || {},
            comments: Array.isArray(parsed.comments) ? parsed.comments : [],
            rates: parsed.rates || {},
        };
    } catch {
        return empty();
    }
}

function write(data: FileShape) {
    const dir = path.dirname(storePath());
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(storePath(), JSON.stringify(data, null, 2));
}

function findVote(data: FileShape, visitorHash: string, ipHash: string): VoteRecord | null {
    if (data.votes[visitorHash]) return data.votes[visitorHash];
    return Object.values(data.votes).find((vote) => vote.ipHash === ipHash) ?? null;
}

function toState(data: FileShape, visitorHash: string, ipHash: string): TeamState {
    const vote = findVote(data, visitorHash, ipHash);
    return {
        ready: true,
        ryan: data.ryan,
        skull: data.skull,
        comments: data.comments.slice(0, COMMENT_LIST_LIMIT),
        yourTeam: vote?.team ?? null,
    };
}

export function createFileStore(): TeamStore {
    return {
        kind: "file",
        ready: true,
        async getState(visitorHash, ipHash) {
            return toState(read(), visitorHash, ipHash);
        },
        async vote(team, visitorHash, ipHash) {
            const data = read();
            const existing = findVote(data, visitorHash, ipHash);
            if (existing?.team === team) return toState(data, visitorHash, ipHash);
            if (existing) {
                data[existing.team] = Math.max(0, data[existing.team] - 1);
                delete data.votes[existing.visitorHash];
            }
            data[team] += 1;
            data.votes[visitorHash] = {
                team,
                visitorHash,
                ipHash,
                updatedAt: new Date().toISOString(),
            };
            write(data);
            return toState(data, visitorHash, ipHash);
        },
        async addComment({ name, body, team, visitorHash, ipHash }) {
            const data = read();
            const vote = findVote(data, visitorHash, ipHash);
            if (!vote) {
                return { state: toState(data, visitorHash, ipHash), error: "Pick a side before commenting." };
            }
            const now = Date.now();
            const rate = data.rates[visitorHash] || data.rates[ipHash] || { lastCommentAt: 0, hourStartedAt: now, hourCount: 0 };
            if (now - rate.lastCommentAt < COMMENT_COOLDOWN_MS) {
                return { state: toState(data, visitorHash, ipHash), error: "Wait a moment before posting again." };
            }
            if (now - rate.hourStartedAt > 3_600_000) {
                rate.hourStartedAt = now;
                rate.hourCount = 0;
            }
            if (rate.hourCount >= COMMENT_HOURLY_CAP) {
                return { state: toState(data, visitorHash, ipHash), error: "Comment limit reached for this hour." };
            }
            const comment: TeamComment = {
                id: `c_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
                name: name || "Reader",
                body,
                team: vote.team,
                createdAt: new Date(now).toISOString(),
            };
            data.comments.unshift(comment);
            data.comments = data.comments.slice(0, 200);
            rate.lastCommentAt = now;
            rate.hourCount += 1;
            data.rates[visitorHash] = rate;
            data.rates[ipHash] = rate;
            write(data);
            return { state: toState(data, visitorHash, ipHash) };
        },
        async deleteComment(id) {
            const data = read();
            const next = data.comments.filter((comment) => comment.id !== id);
            if (next.length === data.comments.length) return false;
            data.comments = next;
            write(data);
            return true;
        },
        async listComments() {
            return read().comments.slice(0, COMMENT_LIST_LIMIT);
        },
        async reset() {
            write(empty());
        },
    };
}
