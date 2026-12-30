import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import {
    COMMENT_COOLDOWN_MS,
    COMMENT_HOURLY_CAP,
    COMMENT_LIST_LIMIT,
} from "@/lib/team-vs/constants";
import type { RateRecord, TeamComment, TeamState, TeamStore, VoteRecord } from "@/lib/team-vs/types";

function parseServiceAccount(): { projectId: string; clientEmail: string; privateKey: string } | null {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
    if (raw) {
        try {
            const parsed = JSON.parse(raw) as {
                project_id?: string;
                client_email?: string;
                private_key?: string;
            };
            if (parsed.project_id && parsed.client_email && parsed.private_key) {
                return {
                    projectId: parsed.project_id,
                    clientEmail: parsed.client_email,
                    privateKey: parsed.private_key.replace(/\\n/g, "\n"),
                };
            }
        } catch {
            return null;
        }
    }
    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "";
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || "";
    const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
    if (projectId && clientEmail && privateKey) {
        return { projectId, clientEmail, privateKey };
    }
    return null;
}

export function firestoreAdminConfigured(): boolean {
    return parseServiceAccount() !== null;
}

function adminApp(): App {
    const existing = getApps()[0];
    if (existing) return existing;
    const account = parseServiceAccount();
    if (!account) throw new Error("Firebase admin is not configured.");
    return initializeApp({
        credential: cert({
            projectId: account.projectId,
            clientEmail: account.clientEmail,
            privateKey: account.privateKey,
        }),
    });
}

function db(): Firestore {
    return getFirestore(adminApp());
}

async function findVote(visitorHash: string, ipHash: string): Promise<VoteRecord | null> {
    const firestore = db();
    const direct = await firestore.collection("teamVsVoters").doc(visitorHash).get();
    if (direct.exists) return direct.data() as VoteRecord;
    const byIp = await firestore.collection("teamVsVoters").where("ipHash", "==", ipHash).limit(1).get();
    if (!byIp.empty) return byIp.docs[0].data() as VoteRecord;
    return null;
}

async function readComments(): Promise<TeamComment[]> {
    const snap = await db()
        .collection("teamVsComments")
        .orderBy("createdAt", "desc")
        .limit(COMMENT_LIST_LIMIT)
        .get();
    return snap.docs.map((doc) => doc.data() as TeamComment);
}

async function toState(visitorHash: string, ipHash: string): Promise<TeamState> {
    const firestore = db();
    const [tally, comments, vote] = await Promise.all([
        firestore.collection("teamVs").doc("tally").get(),
        readComments(),
        findVote(visitorHash, ipHash),
    ]);
    const data = tally.data() || {};
    return {
        ready: true,
        ryan: Number(data.ryan) || 0,
        skull: Number(data.skull) || 0,
        comments,
        yourTeam: vote?.team ?? null,
    };
}

export function createFirestoreStore(): TeamStore {
    return {
        kind: "firestore",
        ready: true,
        getState: toState,
        async vote(team, visitorHash, ipHash) {
            const firestore = db();
            await firestore.runTransaction(async (tx) => {
                const tallyRef = firestore.collection("teamVs").doc("tally");
                const voterRef = firestore.collection("teamVsVoters").doc(visitorHash);
                const tallySnap = await tx.get(tallyRef);
                const voterSnap = await tx.get(voterRef);
                let existing = voterSnap.exists ? (voterSnap.data() as VoteRecord) : null;
                if (!existing) {
                    const ipQuery = await firestore.collection("teamVsVoters").where("ipHash", "==", ipHash).limit(1).get();
                    if (!ipQuery.empty) existing = ipQuery.docs[0].data() as VoteRecord;
                }
                const counts = {
                    ryan: Number(tallySnap.data()?.ryan) || 0,
                    skull: Number(tallySnap.data()?.skull) || 0,
                };
                if (existing?.team === team) return;
                if (existing) {
                    counts[existing.team] = Math.max(0, counts[existing.team] - 1);
                    if (existing.visitorHash !== visitorHash) {
                        tx.delete(firestore.collection("teamVsVoters").doc(existing.visitorHash));
                    }
                }
                counts[team] += 1;
                tx.set(tallyRef, counts);
                tx.set(voterRef, {
                    team,
                    visitorHash,
                    ipHash,
                    updatedAt: new Date().toISOString(),
                } satisfies VoteRecord);
            });
            return toState(visitorHash, ipHash);
        },
        async addComment({ name, body, visitorHash, ipHash }) {
            const vote = await findVote(visitorHash, ipHash);
            if (!vote) {
                return { state: await toState(visitorHash, ipHash), error: "Pick a side before commenting." };
            }
            const firestore = db();
            const rateRef = firestore.collection("teamVsRates").doc(visitorHash);
            const rateSnap = await rateRef.get();
            const now = Date.now();
            const rate = (rateSnap.data() as RateRecord | undefined) || {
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
            await firestore.collection("teamVsComments").doc(comment.id).set(comment);
            await rateRef.set(rate);
            return { state: await toState(visitorHash, ipHash) };
        },
        async deleteComment(id) {
            const ref = db().collection("teamVsComments").doc(id);
            const snap = await ref.get();
            if (!snap.exists) return false;
            await ref.delete();
            return true;
        },
        async listComments() {
            return readComments();
        },
        async reset() {
            const firestore = db();
            const collections = ["teamVsVoters", "teamVsComments", "teamVsRates"];
            for (const name of collections) {
                const snap = await firestore.collection(name).limit(400).get();
                const batch = firestore.batch();
                snap.docs.forEach((doc) => batch.delete(doc.ref));
                if (!snap.empty) await batch.commit();
            }
            await firestore.collection("teamVs").doc("tally").set({ ryan: 0, skull: 0 });
        },
    };
}
