"use client";

import { useState } from "react";
import { useAuthUser } from "@/components/auth/useAuthUser";
import { fieldClass, primaryLinkClass, secondaryLinkClass } from "@/components/store/chrome";
import {
    authErrorMessage,
    linkEmailPassword,
    linkGoogle,
    sendEmailLink,
    sendReset,
    signInAsGuest,
    signInWithEmail,
    signInWithGoogle,
    signUpWithEmail,
} from "@/lib/firebase/auth-actions";
import { isFirebaseConfigured } from "@/lib/store/flags";
import { writePreviewAccount } from "@/lib/store/preview-account";

function Notice({ tone, children }: { tone: "ok" | "error"; children: string }) {
    return <p className={`text-sm ${tone === "ok" ? "text-gold-200" : "text-gold-100"}`}>{children}</p>;
}

export function AuthPanel({ mode }: { mode: "sign-in" | "sign-up" }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [pending, setPending] = useState(false);
    const configured = isFirebaseConfigured();

    function validEmail() {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    async function run(action: () => Promise<void>, preview: string) {
        setError("");
        setNotice("");
        if (!configured) {
            setNotice(preview);
            return;
        }
        setPending(true);
        try {
            await action();
            window.location.href = "/account/";
        } catch (caught) {
            setError(authErrorMessage(caught));
        } finally {
            setPending(false);
        }
    }

    return (
        <div className="glass-card mx-auto max-w-lg rounded-3xl border border-gold-400/20 p-6 md:p-8">
            <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!validEmail()) {
                        setError("Enter a valid email.");
                        setNotice("");
                        return;
                    }
                    if (password.length < 6) {
                        setError("Use a password of at least 6 characters.");
                        setNotice("");
                        return;
                    }
                    void run(
                        () => (mode === "sign-in" ? signInWithEmail(email, password) : signUpWithEmail(email, password)),
                        "Preview mode. Nothing was sent."
                    );
                }}
            >
                <label className="text-sm text-white/70" htmlFor="email">
                    Email
                    <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={`${fieldClass} mt-2`} />
                </label>
                <label className="text-sm text-white/70" htmlFor="password">
                    Password
                    <input
                        id="password"
                        type="password"
                        autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={`${fieldClass} mt-2`}
                    />
                </label>
                <button type="submit" disabled={pending} className={primaryLinkClass}>
                    {mode === "sign-in" ? "Sign in" : "Create account"}
                </button>
            </form>

            <div className="mt-4 grid gap-3">
                <button
                    type="button"
                    className={secondaryLinkClass}
                    onClick={() => {
                        if (!validEmail()) {
                            setError("Enter a valid email.");
                            return;
                        }
                        void run(() => sendEmailLink(email, "sign-in"), "Preview mode. No email link was sent.");
                    }}
                >
                    Email me a sign-in link
                </button>
                <button type="button" className={secondaryLinkClass} onClick={() => void run(() => signInWithGoogle(), "Preview mode. Google was not opened.")}>
                    Continue with Google
                </button>
                <button
                    type="button"
                    className={secondaryLinkClass}
                    onClick={() => {
                        if (!configured) {
                            writePreviewAccount({
                                uid: "preview-reader",
                                email: "",
                                displayName: "Guest",
                                isAnonymous: true,
                                providers: ["anonymous"],
                            });
                            window.location.href = "/account/";
                            return;
                        }
                        void run(() => signInAsGuest(), "Preview mode. No guest session was created.");
                    }}
                >
                    Continue as guest
                </button>
                {mode === "sign-in" ? (
                    <button
                        type="button"
                        className="text-left text-xs text-white/50 hover:text-gold-300"
                        onClick={() => {
                            if (!validEmail()) {
                                setError("Enter a valid email.");
                                return;
                            }
                            void run(() => sendReset(email), "Preview mode. No reset email was sent.");
                        }}
                    >
                        Email me a password reset
                    </button>
                ) : null}
            </div>

            <div className="mt-4 space-y-2">
                {error ? <Notice tone="error">{error}</Notice> : null}
                {notice ? <Notice tone="ok">{notice}</Notice> : null}
            </div>

            <p className="mt-6 text-sm text-white/50">
                {mode === "sign-in" ? (
                    <a className="text-gold-300 hover:text-gold-200" href="/account/sign-up/">
                        Create an account
                    </a>
                ) : (
                    <a className="text-gold-300 hover:text-gold-200" href="/account/sign-in/">
                        Already have an account
                    </a>
                )}
            </p>
        </div>
    );
}

export function UpgradePanel() {
    const { user } = useAuthUser();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    if (!user?.isAnonymous) return null;

    function previewUpgrade(providers: string[], nextEmail: string) {
        writePreviewAccount({
            uid: "preview-reader",
            email: nextEmail,
            displayName: nextEmail ? nextEmail.split("@")[0] : "Reader",
            isAnonymous: false,
            providers,
        });
        setMessage("Preview mode. No account was linked.");
        setError("");
    }

    return (
        <section className="glass-card mt-8 rounded-3xl border border-gold-400/20 p-6">
            <h2 className="font-serif text-2xl font-bold text-white">Keep this guest account</h2>
            <p className="mt-2 text-sm text-white/50">Link an email, a password, or Google. Your library stays on this guest until you do.</p>
            <form
                className="mt-4 grid gap-3"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
                        setError("Enter an email and a password of at least 6 characters.");
                        return;
                    }
                    if (!isFirebaseConfigured() || user.source !== "firebase") {
                        previewUpgrade(["password"], email);
                        return;
                    }
                    void linkEmailPassword(email, password)
                        .then(() => setMessage("Email linked."))
                        .catch((caught) => setError(authErrorMessage(caught)));
                }}
            >
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className={fieldClass} />
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className={fieldClass} />
                <button type="submit" className={primaryLinkClass}>
                    Link email and password
                </button>
            </form>
            <div className="mt-3 flex flex-wrap gap-3">
                <button
                    type="button"
                    className={secondaryLinkClass}
                    onClick={() => {
                        if (!isFirebaseConfigured() || user.source !== "firebase") {
                            previewUpgrade(["google.com"], user.email);
                            return;
                        }
                        void linkGoogle()
                            .then(() => setMessage("Google linked."))
                            .catch((caught) => setError(authErrorMessage(caught)));
                    }}
                >
                    Link Google
                </button>
                <button
                    type="button"
                    className={secondaryLinkClass}
                    onClick={() => {
                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                            setError("Enter an email for the sign-in link.");
                            return;
                        }
                        if (!isFirebaseConfigured() || user.source !== "firebase") {
                            setMessage("Preview mode. No email link was sent.");
                            setError("");
                            return;
                        }
                        void sendEmailLink(email, "link")
                            .then(() => setMessage("Check that inbox for the link."))
                            .catch((caught) => setError(authErrorMessage(caught)));
                    }}
                >
                    Link with an email link
                </button>
            </div>
            {message ? <p className="mt-3 text-sm text-gold-200">{message}</p> : null}
            {error ? <p className="mt-3 text-sm text-gold-100">{error}</p> : null}
        </section>
    );
}
