"use client";

import { FormEvent, useState } from "react";
import { teamLabel } from "@/lib/team-vs/constants";
import type { TeamComment } from "@/lib/team-vs/types";

export function TeamVsAdmin() {
    const [key, setKey] = useState("");
    const [comments, setComments] = useState<TeamComment[]>([]);
    const [error, setError] = useState("");
    const [ready, setReady] = useState(false);

    async function load(event?: FormEvent) {
        event?.preventDefault();
        setError("");
        const response = await fetch("/api/team-vs/admin/", {
            headers: { "x-team-vs-admin": key },
            cache: "no-store",
        });
        const data = (await response.json()) as { ok?: boolean; comments?: TeamComment[]; error?: string };
        if (!response.ok) {
            setReady(false);
            setError(data.error || "Admin key rejected.");
            return;
        }
        setComments(data.comments || []);
        setReady(true);
    }

    async function remove(id: string) {
        const response = await fetch("/api/team-vs/admin/", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-team-vs-admin": key },
            body: JSON.stringify({ id, key }),
            cache: "no-store",
        });
        const data = (await response.json()) as { comments?: TeamComment[]; error?: string };
        if (!response.ok) {
            setError(data.error || "Could not delete that comment.");
            return;
        }
        setComments(data.comments || []);
    }

    return (
        <div className="team-vs-panel">
            <p className="team-vs-kicker">Staff only</p>
            <h1 className="team-vs-display" style={{ fontSize: "2.4rem", margin: "0.3rem 0 0.8rem" }}>
                Delete comments
            </h1>
            <p className="team-vs-copy">Enter the admin key, then tap Delete on any comment.</p>
            <form onSubmit={(event) => void load(event)} style={{ display: "grid", gap: "0.7rem", marginTop: "1rem" }}>
                <label>
                    <span className="team-vs-kicker">Admin key</span>
                    <input
                        className="team-vs-input"
                        type="password"
                        value={key}
                        onChange={(event) => setKey(event.target.value)}
                        autoComplete="current-password"
                    />
                </label>
                <button className="team-vs-btn ryan" type="submit">
                    Open comment list
                </button>
            </form>
            {error ? (
                <p className="team-vs-copy team-vs-error" role="alert">
                    {error}
                </p>
            ) : null}
            {ready ? (
                <div style={{ marginTop: "1rem" }}>
                    {comments.length === 0 ? <p className="team-vs-copy">No comments on the wall.</p> : null}
                    {comments.map((item) => (
                        <article className="team-vs-comment" key={item.id}>
                            <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
                                <span className={`team-vs-badge ${item.team}`}>{teamLabel(item.team)}</span>
                                <strong>{item.name}</strong>
                            </div>
                            <p className="team-vs-copy">{item.body}</p>
                            <button className="team-vs-btn skull" type="button" onClick={() => void remove(item.id)}>
                                Delete comment
                            </button>
                        </article>
                    ))}
                </div>
            ) : null}
        </div>
    );
}
