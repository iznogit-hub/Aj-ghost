"use client";

import { useEffect, useState } from "react";
import { AuthPanel, UpgradePanel } from "@/components/auth/AuthPanel";
import { useAuthUser } from "@/components/auth/useAuthUser";
import {
    EmptyState,
    ErrorState,
    HomeLink,
    PageHeading,
    PreviewBanner,
    StateLinks,
    StoreShell,
    primaryLinkClass,
    secondaryLinkClass,
    usePreviewView,
} from "@/components/store/chrome";
import { authErrorMessage, completeEmailLink, emailLinkPending, signOutAccount, storedEmailForLink } from "@/lib/firebase/auth-actions";
import { listLibrary, listOrders, type LibraryEntry, type OrderSummary } from "@/lib/firebase/data";
import { isFirebaseConfigured } from "@/lib/store/flags";
import { writePreviewAccount } from "@/lib/store/preview-account";

function Frame({ path, children }: { path: string; children: React.ReactNode }) {
    return (
        <StoreShell>
            <HomeLink />
            <PreviewBanner />
            {children}
            <StateLinks path={path} />
        </StoreShell>
    );
}

export function SignInScreen() {
    const view = usePreviewView();
    return (
        <Frame path="/account/sign-in/">
            <PageHeading kicker="Account" title="Sign in" />
            {view === "error" ? <ErrorState body="Preview example of an error. No request was made." /> : null}
            {view === "empty" ? <EmptyState title="No account on this page." body="Sign in to open a profile." /> : null}
            {view === "ready" ? <AuthPanel mode="sign-in" /> : null}
        </Frame>
    );
}

export function SignUpScreen() {
    const view = usePreviewView();
    return (
        <Frame path="/account/sign-up/">
            <PageHeading kicker="Account" title="Create account" />
            {view === "error" ? <ErrorState body="Preview example of an error. No request was made." /> : null}
            {view === "empty" ? <EmptyState title="Nothing to create yet." body="Add an email and a password to open an account." /> : null}
            {view === "ready" ? <AuthPanel mode="sign-up" /> : null}
        </Frame>
    );
}

export function FinishSignInScreen() {
    const view = usePreviewView();
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [pending, setPending] = useState(false);

    useEffect(() => {
        setEmail(storedEmailForLink());
    }, []);

    return (
        <Frame path="/account/finish-sign-in/">
            <PageHeading kicker="Account" title="Email link" />
            {view === "error" ? <ErrorState body="Preview example of an error. No request was made." /> : null}
            {view === "empty" ? <EmptyState title="No sign-in link is open." body="Open the link from your inbox to finish." /> : null}
            {view === "ready" ? (
                <form
                    className="glass-card max-w-lg rounded-3xl border border-gold-400/20 p-6 md:p-8"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                            setError("Enter the email that asked for the link.");
                            setNotice("");
                            return;
                        }
                        if (!isFirebaseConfigured()) {
                            setNotice("Preview mode. This link was not completed, and no email was sent.");
                            setError("");
                            return;
                        }
                        if (!emailLinkPending()) {
                            setError("This page is not an email sign-in link.");
                            setNotice("");
                            return;
                        }
                        setPending(true);
                        void completeEmailLink(email)
                            .then(() => {
                                window.location.href = "/account/";
                            })
                            .catch((caught) => setError(authErrorMessage(caught)))
                            .finally(() => setPending(false));
                    }}
                >
                    <p className="text-sm text-white/60">Confirm the email that asked for this link.</p>
                    <label className="mt-4 block text-sm text-white/70" htmlFor="link-email">
                        Email
                        <input id="link-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-gold-400/20 bg-navy-950/80 px-4 py-3 text-sm text-white outline-none focus:border-gold-400/60" />
                    </label>
                    <button type="submit" disabled={pending} className={`${primaryLinkClass} mt-4`}>
                        {pending ? "Finishing" : "Finish sign-in"}
                    </button>
                    {error ? <p className="mt-3 text-sm text-gold-100">{error}</p> : null}
                    {notice ? <p className="mt-3 text-sm text-gold-200">{notice}</p> : null}
                </form>
            ) : null}
        </Frame>
    );
}

export function AccountScreen() {
    const view = usePreviewView();
    const { ready, user, profileError } = useAuthUser();
    const configured = isFirebaseConfigured();
    const [library, setLibrary] = useState<LibraryEntry[] | null>(null);
    const [libraryError, setLibraryError] = useState("");

    useEffect(() => {
        if (!configured || user?.source !== "firebase") return;
        void listLibrary(user.uid)
            .then(setLibrary)
            .catch((caught) => setLibraryError(caught instanceof Error ? caught.message : "The library could not be loaded."));
    }, [configured, user]);

    let body: React.ReactNode;
    if (view === "error") body = <ErrorState body="Preview example of an error. No request was made." />;
    else if (view === "empty") body = <EmptyState title="No profile is open." body="Sign in to see an account." />;
    else if (!ready) body = <p className="text-white/50">Loading the account.</p>;
    else if (!user) {
        body = (
            <div className="glass-card max-w-lg rounded-3xl border border-gold-400/20 p-8">
                <h2 className="font-serif text-3xl font-bold">No profile is open.</h2>
                <div className="mt-6 flex flex-wrap gap-3">
                    <a className={primaryLinkClass} href="/account/sign-in/">
                        Sign in
                    </a>
                    <a className={secondaryLinkClass} href="/account/sign-up/">
                        Create account
                    </a>
                </div>
            </div>
        );
    } else {
        body = (
            <div>
                <div className="glass-card rounded-3xl border border-gold-400/20 p-6 md:p-8">
                    {user.source === "preview" ? <p className="mb-3 font-mono text-xs uppercase tracking-widest text-gold-300">Preview account — not saved</p> : null}
                    <h2 className="font-serif text-3xl font-bold">{user.displayName || (user.isAnonymous ? "Guest" : "Reader")}</h2>
                    <p className="mt-2 text-sm text-white/60">{user.email || "No email on this guest session."}</p>
                    <p className="mt-2 font-mono text-xs uppercase tracking-widest text-white/40">{user.isAnonymous ? "Guest" : user.providers.join(" · ") || "Signed in"}</p>
                    {profileError ? <p className="mt-3 text-sm text-gold-100">{profileError}</p> : null}
                    <div className="mt-6 flex flex-wrap gap-3">
                        <a className={secondaryLinkClass} href="/account/orders/">
                            Orders
                        </a>
                        <button
                            type="button"
                            className={secondaryLinkClass}
                            onClick={() => {
                                if (user.source === "preview") {
                                    writePreviewAccount(null);
                                    return;
                                }
                                void signOutAccount();
                            }}
                        >
                            Sign out
                        </button>
                    </div>
                </div>
                <UpgradePanel />
                <section className="mt-8">
                    <h2 className="font-serif text-2xl font-bold">Library</h2>
                    {libraryError ? <p className="mt-3 text-sm text-gold-100">{libraryError}</p> : null}
                    {user.source === "preview" ? (
                        <div className="glass-card mt-4 rounded-3xl border border-dashed border-gold-400/30 p-6">
                            <p className="font-mono text-xs uppercase tracking-widest text-gold-300">Example only — not saved</p>
                            <p className="mt-3 text-white">HUNTED</p>
                            <p className="mt-1 text-sm text-white/50">A signed-in reader can keep the free download here. Preview mode does not write it.</p>
                        </div>
                    ) : null}
                    {user.source === "firebase" && library && !library.length ? <p className="mt-4 text-sm text-white/50">Nothing saved yet.</p> : null}
                    {library && library.length ? (
                        <ul className="mt-4 space-y-3">
                            {library.map((entry) => (
                                <li key={entry.bookId} className="glass-card rounded-2xl border border-gold-400/20 px-4 py-3">
                                    <p className="font-serif text-xl">{entry.title}</p>
                                    <p className="text-xs uppercase tracking-widest text-white/40">{entry.source}</p>
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </section>
            </div>
        );
    }

    return (
        <Frame path="/account/">
            <PageHeading kicker="Account" title="Account" />
            {body}
        </Frame>
    );
}

export function OrdersScreen() {
    const view = usePreviewView();
    const { ready, user } = useAuthUser();
    const configured = isFirebaseConfigured();
    const [orders, setOrders] = useState<OrderSummary[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!configured || user?.source !== "firebase") return;
        void listOrders(user.uid)
            .then(setOrders)
            .catch((caught) => setError(caught instanceof Error ? caught.message : "Orders could not be loaded."));
    }, [configured, user]);

    let body: React.ReactNode;
    if (view === "error") body = <ErrorState body="Preview example of an error. No request was made." />;
    else if (view === "empty") body = <EmptyState title="No orders." body="Paid direct-sale orders would be listed here." />;
    else if (!ready) body = <p className="text-white/50">Loading orders.</p>;
    else if (!user) {
        body = (
            <EmptyState title="Sign in to see orders." body="Guest and saved accounts only see their own orders." />
        );
    } else if (error) body = <ErrorState body={error} />;
    else if (user.source === "preview") {
        body = (
            <div className="glass-card rounded-3xl border border-dashed border-gold-400/40 p-6 md:p-8">
                <p className="font-mono text-xs uppercase tracking-widest text-gold-300">Example order — not created</p>
                <h2 className="mt-3 font-serif text-2xl font-bold">SAMPLE — Direct sale</h2>
                <p className="mt-2 text-sm text-white/50">Paid. A BookFunnel link would show after a real payment. Nothing was charged.</p>
            </div>
        );
    } else if (orders && !orders.length) {
        body = <EmptyState title="No orders." body="Paid direct-sale orders would be listed here." />;
    } else if (!orders) {
        body = <p className="text-white/50">Loading orders.</p>;
    } else {
        body = (
            <ul className="space-y-4">
                {orders.map((order) => (
                    <li key={order.id} className="glass-card rounded-3xl border border-gold-400/20 p-6">
                        <p className="font-mono text-xs uppercase tracking-widest text-gold-400/80">{order.status}</p>
                        <h2 className="mt-2 font-serif text-2xl">{order.id}</h2>
                        <ul className="mt-3 text-sm text-white/70">
                            {order.items.map((item) => (
                                <li key={item.title}>
                                    {item.title} × {item.quantity}
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <Frame path="/account/orders/">
            <PageHeading kicker="Account" title="Orders" />
            {body}
        </Frame>
    );
}
