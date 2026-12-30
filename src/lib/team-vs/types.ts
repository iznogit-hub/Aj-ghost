import type { TeamId } from "@/lib/team-vs/constants";

export type TeamComment = {
    id: string;
    name: string;
    body: string;
    team: TeamId;
    createdAt: string;
};

export type TeamState = {
    ready: boolean;
    ryan: number;
    skull: number;
    comments: TeamComment[];
    yourTeam: TeamId | null;
    message?: string;
};

export type VoteRecord = {
    team: TeamId;
    visitorHash: string;
    ipHash: string;
    updatedAt: string;
};

export type RateRecord = {
    lastCommentAt: number;
    hourStartedAt: number;
    hourCount: number;
};

export type TeamStore = {
    kind: "upstash" | "firestore" | "file" | "none";
    ready: boolean;
    getState(visitorHash: string, ipHash: string): Promise<TeamState>;
    vote(team: TeamId, visitorHash: string, ipHash: string): Promise<TeamState>;
    addComment(input: {
        name: string;
        body: string;
        team: TeamId;
        visitorHash: string;
        ipHash: string;
    }): Promise<{ state: TeamState; error?: string }>;
    deleteComment(id: string): Promise<boolean>;
    listComments(): Promise<TeamComment[]>;
    reset(): Promise<void>;
};
