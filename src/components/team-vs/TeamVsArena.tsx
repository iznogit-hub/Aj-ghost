"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
    COMMENT_MAX,
    HUNTED_FREE_COPY_CTA,
    NAME_MAX,
    RYAN_FIGHTER_ALT,
    SKULL_FIGHTER_ALT,
    TEAM_RYAN,
    TEAM_SKULL,
    TEAM_STORAGE_KEY,
    TEAM_VS_ASSET,
    VISITOR_STORAGE_KEY,
    teamLabel,
    type TeamId,
} from "@/lib/team-vs/constants";
import type { TeamComment, TeamState } from "@/lib/team-vs/types";
import { KintsugiCrack } from "@/components/team-vs/KintsugiCrack";

type BookLinks = {
    hunted: string;
    fractured: string;
    digital: string;
    huntedReview: string;
    fracturedReview: string;
    digitalReview: string;
};

function visitorId(): string {
    try {
        const existing = localStorage.getItem(VISITOR_STORAGE_KEY);
        if (existing && /^[a-f0-9]{32}$/.test(existing)) return existing;
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        const next = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
        localStorage.setItem(VISITOR_STORAGE_KEY, next);
        return next;
    } catch {
        return "";
    }
}

function Fighter({ team }: { team: TeamId }) {
    const ryan = team === TEAM_RYAN;
    return (
        <picture>
            <source type="image/webp" srcSet={`${TEAM_VS_ASSET}/${ryan ? "ryan" : "skull"}.webp`} />
            <img
                src={`${TEAM_VS_ASSET}/${ryan ? "ryan" : "skull"}.png`}
                alt={ryan ? RYAN_FIGHTER_ALT : SKULL_FIGHTER_ALT}
                width={940}
                height={1200}
            />
        </picture>
    );
}

export function TeamVsArena({ books, initialState }: { books: BookLinks; initialState: TeamState }) {
    const [state, setState] = useState<TeamState>(initialState);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [website, setWebsite] = useState("");
    const [adminKey, setAdminKey] = useState("");
    const [adminOn, setAdminOn] = useState(false);

    const total = state.ryan + state.skull;
    const ryanPct = total ? Math.round((state.ryan / total) * 100) : 0;
    const skullPct = total ? 100 - ryanPct : 0;

    async function refresh() {
        const response = await fetch("/api/team-vs/state/", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as TeamState;
        if (!data || typeof data.ready !== "boolean") return;
        setState(data);
        if (data.yourTeam) {
            try {
                localStorage.setItem(TEAM_STORAGE_KEY, data.yourTeam);
            } catch {
                /* ignore */
            }
        }
    }

    useEffect(() => {
        void refresh().catch(() => undefined);
    }, []);

    async function vote(team: TeamId) {
        setBusy(true);
        setError("");
        try {
            const response = await fetch("/api/team-vs/vote/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ team, visitorId: visitorId() }),
            });
            const data = (await response.json()) as TeamState & { error?: string };
            if (!response.ok) {
                setError(data.error || "Could not record that vote.");
            } else {
                setState(data);
                if (data.yourTeam) localStorage.setItem(TEAM_STORAGE_KEY, data.yourTeam);
            }
        } catch {
            setError("Voting opens soon.");
        } finally {
            setBusy(false);
        }
    }

    async function postComment(event: FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
            const response = await fetch("/api/team-vs/comment/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, comment, website, visitorId: visitorId() }),
            });
            const data = (await response.json()) as TeamState & { error?: string };
            if (!response.ok) {
                setError(data.error || "Comment rejected.");
            } else {
                setState(data);
                setComment("");
                void refresh().catch(() => undefined);
            }
        } catch {
            setError("Could not post that comment.");
        } finally {
            setBusy(false);
        }
    }

    async function unlockAdmin(event: FormEvent) {
        event.preventDefault();
        const response = await fetch("/api/team-vs/admin/", {
            headers: { "x-team-vs-admin": adminKey },
        });
        if (!response.ok) {
            setError("Admin key rejected.");
            setAdminOn(false);
            return;
        }
        setAdminOn(true);
        setError("");
    }

    async function removeComment(id: string) {
        const response = await fetch("/api/team-vs/admin/", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-team-vs-admin": adminKey },
            body: JSON.stringify({ id, key: adminKey }),
        });
        if (!response.ok) {
            setError("Could not delete that comment.");
            return;
        }
        setState((current) => ({ ...current, comments: current.comments.filter((item) => item.id !== id) }));
    }

    const statusLine = useMemo(() => {
        if (!state.ready) return state.message || "Voting opens soon.";
        if (state.yourTeam) return `You stand with ${teamLabel(state.yourTeam)}. You can switch sides.`;
        return "One vote per visitor. Real counts only.";
    }, [state]);

    return (
        <>
            <section className="team-vs-wrap" aria-labelledby="choose-side">
                <p className="team-vs-kicker" style={{ marginTop: "1.4rem" }}>
                    The Ryan Kane Series
                </p>
                <h1 id="choose-side" className="team-vs-display" style={{ fontSize: "clamp(2.4rem, 8vw, 5.2rem)", margin: "0.35rem 0 0.6rem" }}>
                    Choose your side
                </h1>
                <p className="team-vs-copy">
                    Skull trained Ryan. The promise of salvation was a trap. Now Ryan is the hunter. Sofia and Tony are caught in the crossfire, on neither side.
                </p>
                <KintsugiCrack />
            </section>

            <section className="team-vs-wrap team-vs-arena" aria-label="Character select">
                <article className="team-vs-fighter ryan">
                    <div className="team-vs-mark team-vs-side" aria-hidden="true">
                        R
                    </div>
                    <p className="team-vs-kicker team-vs-side">Left side · #TeamRyan</p>
                    <h2 className="team-vs-display" style={{ fontSize: "2.4rem", margin: "0.2rem 0 0.6rem" }}>
                        Ryan Kane
                    </h2>
                    <div className="team-vs-portrait">
                        <Fighter team={TEAM_RYAN} />
                    </div>
                    <p className="team-vs-copy" style={{ marginTop: "0.8rem" }}>
                        Skull trained Ryan. Ryan is living in his car in Phoenix. He lost seven hours, then woke to calls placed from his own phone. Now he becomes the hunter.
                    </p>
                    <button className="team-vs-btn ryan" type="button" disabled={busy || !state.ready} onClick={() => void vote(TEAM_RYAN)}>
                        Join Team Ryan
                    </button>
                </article>

                <div className="team-vs-mid">
                    <KintsugiCrack vertical />
                    <div className="team-vs-emblem" aria-hidden="true">
                        VS
                    </div>
                    <div className="team-vs-counts" aria-live="polite">
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                                <span className="team-vs-side" style={{ color: "#e6c04e" }}>#TeamRyan · left</span>
                                <strong>{state.ryan}</strong>
                            </div>
                            <div className="team-vs-bar ryan" aria-hidden="true">
                                <span style={{ width: `${ryanPct}%` }} />
                            </div>
                        </div>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                                <span className="team-vs-side" style={{ color: "#f0d889" }}>#TeamSkull · right</span>
                                <strong>{state.skull}</strong>
                            </div>
                            <div className="team-vs-bar skull" aria-hidden="true">
                                <span style={{ width: `${skullPct}%` }} />
                            </div>
                        </div>
                        <p className="team-vs-kicker" style={{ textAlign: "center" }}>
                            {statusLine}
                        </p>
                    </div>
                </div>

                <article className="team-vs-fighter skull">
                    <div className="team-vs-mark team-vs-side" aria-hidden="true">
                        S
                    </div>
                    <p className="team-vs-kicker team-vs-side">Right side · #TeamSkull</p>
                    <h2 className="team-vs-display" style={{ fontSize: "2.4rem", margin: "0.2rem 0 0.6rem" }}>
                        Skull
                    </h2>
                    <div className="team-vs-portrait">
                        <Fighter team={TEAM_SKULL} />
                    </div>
                    <p className="team-vs-copy" style={{ marginTop: "0.8rem" }}>
                        Skull is a nickname, not a name. He is the man in the gray suit. He pulled Ryan back with a promise of salvation. It was a trap. Skull trained Ryan.
                    </p>
                    <button className="team-vs-btn skull" type="button" disabled={busy || !state.ready} onClick={() => void vote(TEAM_SKULL)}>
                        Join Team Skull
                    </button>
                </article>
            </section>

            <div className="team-vs-wrap">
                <KintsugiCrack />
            </div>

            <section className="team-vs-wrap" style={{ marginTop: "0.4rem" }}>
                <div className="team-vs-panel">
                    <p className="team-vs-kicker">Caught in the crossfire</p>
                    <h2 className="team-vs-display" style={{ fontSize: "2rem", margin: "0.3rem 0" }}>
                        Sofia and Tony
                    </h2>
                    <p className="team-vs-copy">Sofia. Tony. Neither fighter. No side.</p>
                </div>
            </section>

            <section className="team-vs-wrap" style={{ marginTop: "1.5rem" }} aria-labelledby="book-ryan">
                <div className="team-vs-panel team-vs-book">
                    <img src="/investigations/case-01/img/cover_hunted.jpg" alt="HUNTED, The Ryan Kane Series Prequel, book cover" width={403} height={600} />
                    <div>
                        <p className="team-vs-kicker">The Ryan Kane Series Prequel</p>
                        <h2 id="book-ryan" className="team-vs-display" style={{ fontSize: "2.2rem", margin: "0.25rem 0" }}>
                            HUNTED
                        </h2>
                        <p className="team-vs-copy">
                            A cop gave Ryan Kane seventy-two hours to move his car. A black sedan. A phone pointed his way. He tells himself it is paranoia.
                        </p>
                        <p className="team-vs-copy">{HUNTED_FREE_COPY_CTA}</p>
                        <p>
                            <a className="team-vs-btn ryan" href={books.hunted} target="_blank" rel="noopener noreferrer">
                                HUNTED on Amazon
                            </a>
                        </p>
                        <p>
                            <a className="team-vs-link" href={books.huntedReview} target="_blank" rel="noopener noreferrer">
                                Leave an Honest Review
                            </a>
                        </p>
                    </div>
                </div>
            </section>

            <section className="team-vs-wrap" style={{ marginTop: "1.5rem" }} aria-labelledby="why-side">
                <div className="team-vs-panel">
                    <p className="team-vs-kicker">Comment wall</p>
                    <h2 id="why-side" className="team-vs-display" style={{ fontSize: "2.2rem", margin: "0.25rem 0 0.6rem" }}>
                        Why this side?
                    </h2>
                    <p className="team-vs-copy">Pick a side first, then say why. Name is optional.</p>
                    <form onSubmit={(event) => void postComment(event)} style={{ display: "grid", gap: "0.7rem", marginTop: "0.8rem" }}>
                        <label className="team-vs-hp">
                            Website
                            <input value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
                        </label>
                        <label>
                            <span className="team-vs-kicker">Name, optional</span>
                            <input
                                className="team-vs-input"
                                value={name}
                                maxLength={NAME_MAX}
                                onChange={(event) => setName(event.target.value)}
                                autoComplete="nickname"
                            />
                        </label>
                        <label>
                            <span className="team-vs-kicker">Comment</span>
                            <textarea
                                className="team-vs-textarea"
                                value={comment}
                                maxLength={COMMENT_MAX}
                                rows={4}
                                onChange={(event) => setComment(event.target.value)}
                                required
                            />
                        </label>
                        {error ? (
                            <p className="team-vs-copy team-vs-error" role="alert">
                                {error}
                            </p>
                        ) : null}
                        <button className={`team-vs-btn ${state.yourTeam === TEAM_SKULL ? "skull" : "ryan"}`} type="submit" disabled={busy || !state.ready || !state.yourTeam}>
                            Post comment
                        </button>
                    </form>
                    <div style={{ marginTop: "1rem" }}>
                        {state.comments.length === 0 ? (
                            <p className="team-vs-copy">No comments yet. Be the first after you pick a side.</p>
                        ) : (
                            state.comments.map((item: TeamComment) => (
                                <article className="team-vs-comment" key={item.id}>
                                    <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
                                        <span className={`team-vs-badge ${item.team}`}>{teamLabel(item.team)}</span>
                                        <strong>{item.name}</strong>
                                    </div>
                                    <p className="team-vs-copy" style={{ margin: "0.45rem 0 0" }}>
                                        {item.body}
                                    </p>
                                    {adminOn ? (
                                        <button className="team-vs-btn skull" type="button" style={{ marginTop: "0.6rem" }} onClick={() => void removeComment(item.id)}>
                                            Delete comment
                                        </button>
                                    ) : null}
                                </article>
                            ))
                        )}
                    </div>
                    <form onSubmit={(event) => void unlockAdmin(event)} style={{ display: "grid", gap: "0.6rem", marginTop: "1.2rem" }}>
                        <label>
                            <span className="team-vs-kicker">Staff delete</span>
                            <input
                                className="team-vs-input"
                                type="password"
                                value={adminKey}
                                onChange={(event) => setAdminKey(event.target.value)}
                                autoComplete="current-password"
                            />
                        </label>
                        <button className="team-vs-btn skull" type="submit">
                            Unlock delete buttons
                        </button>
                    </form>
                </div>
            </section>

            <section className="team-vs-wrap" style={{ marginTop: "1.5rem" }} aria-labelledby="book-fractured">
                <div className="team-vs-panel team-vs-book">
                    <img src="/investigations/case-01/img/cover_fractured_ground.jpg" alt="FRACTURED GROUND book cover" width={403} height={600} />
                    <div>
                        <p className="team-vs-kicker">Book 2</p>
                        <h2 id="book-fractured" className="team-vs-display" style={{ fontSize: "2.2rem", margin: "0.25rem 0" }}>
                            FRACTURED GROUND
                        </h2>
                        <p className="team-vs-copy">
                            Skull pulled Ryan back with a promise of salvation. Within weeks he has an apartment, a paycheck, and purpose. His sister disappears. His girlfriend leaves.
                        </p>
                        <p>
                            <a className="team-vs-btn skull" href={books.fractured} target="_blank" rel="noopener noreferrer">
                                FRACTURED GROUND on Amazon
                            </a>
                        </p>
                        <p>
                            <a className="team-vs-link" href={books.fracturedReview} target="_blank" rel="noopener noreferrer">
                                Leave an Honest Review
                            </a>
                        </p>
                    </div>
                </div>
            </section>

            <section className="team-vs-wrap" style={{ margin: "1.5rem auto 2.5rem" }} aria-labelledby="book-digital">
                <div className="team-vs-panel team-vs-book">
                    <img src="/investigations/case-01/img/cover_digital_ascent.jpg" alt="Digital Ascent book cover" width={403} height={600} />
                    <div>
                        <p className="team-vs-kicker">Book 3, out now</p>
                        <h2 id="book-digital" className="team-vs-display" style={{ fontSize: "2.2rem", margin: "0.25rem 0" }}>
                            Digital Ascent
                        </h2>
                        <p className="team-vs-copy">
                            Skull gave Ryan a job running an investment fund. Ryan finds a hidden override. Every server log says he built the trap. Skull trained Ryan, who now becomes the hunter.
                        </p>
                        <p>
                            <a className="team-vs-btn ryan" href={books.digital} target="_blank" rel="noopener noreferrer">
                                Digital Ascent on Amazon
                            </a>
                        </p>
                        <p>
                            <a className="team-vs-link" href={books.digitalReview} target="_blank" rel="noopener noreferrer">
                                Leave an Honest Review
                            </a>
                        </p>
                    </div>
                </div>
            </section>
        </>
    );
}
