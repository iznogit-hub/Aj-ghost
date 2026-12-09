"use client";

import { useEffect, useState } from "react";
import Footer from "@/sections/Footer";
import Navbar from "@/sections/Navbar";
import Tag from "@/components/Tag";
import { isFirebaseConfigured } from "@/lib/store/flags";

export const fieldClass =
    "w-full rounded-xl border border-gold-400/20 bg-navy-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-gold-400/60";

export const primaryLinkClass =
    "inline-flex items-center justify-center gap-1.5 rounded-full bg-gold-400 px-4 py-2 text-xs font-bold text-navy-950 shadow-lg shadow-gold-400/20 transition hover:bg-gold-300";

export const secondaryLinkClass =
    "inline-flex items-center justify-center rounded-full border border-gold-400/30 px-4 py-2 text-xs font-semibold text-gold-200 transition hover:border-gold-400 hover:text-gold-300";

export type PreviewView = "ready" | "empty" | "error";

export function usePreviewView(): PreviewView {
    const [view, setView] = useState<PreviewView>("ready");
    useEffect(() => {
        if (isFirebaseConfigured()) return;
        const value = new URLSearchParams(window.location.search).get("view");
        if (value === "empty" || value === "error") setView(value);
    }, []);
    return view;
}

export function useDemoMode(): boolean {
    const [demo, setDemo] = useState(!isFirebaseConfigured());
    useEffect(() => {
        const requested = new URLSearchParams(window.location.search).get("demo") === "1";
        setDemo(!isFirebaseConfigured() || requested);
    }, []);
    return demo;
}

export function StoreShell({ children }: { children: React.ReactNode }) {
    return (
        <main className="flex min-h-screen flex-col justify-between bg-navy-950 text-white selection:bg-gold-400 selection:text-navy-950">
            <Navbar />
            <div className="relative pb-20 pt-32">
                <div className="pointer-events-none absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-gold-400/5 blur-[160px]" />
                <div className="container relative z-10 mx-auto max-w-6xl px-4">{children}</div>
            </div>
            <Footer />
        </main>
    );
}

export function PageHeading({ kicker, title }: { kicker: string; title: string }) {
    return (
        <div className="mb-10 max-w-3xl">
            <Tag>{kicker}</Tag>
            <h1 className="mt-6 font-serif text-4xl font-bold tracking-tight text-white md:text-6xl">{title}</h1>
        </div>
    );
}

export function PreviewBanner() {
    if (isFirebaseConfigured()) return null;
    return (
        <div className="mb-8 rounded-2xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-sm text-gold-100">
            <p className="font-semibold tracking-wide text-gold-300">Preview mode</p>
            <p className="mt-1 text-white/70">
                Firebase, Stripe, and PayPal are not configured. These screens are for review. Nothing is saved, sent, or charged.
            </p>
        </div>
    );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
    return (
        <div className="glass-card rounded-3xl border border-gold-400/20 p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-gold-400/80">Empty state</p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-white">{title}</h2>
            <p className="mx-auto mt-3 max-w-md text-white/50">{body}</p>
        </div>
    );
}

export function ErrorState({ body }: { body: string }) {
    return (
        <div className="glass-card rounded-3xl border border-gold-400/20 p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-gold-400/80">Error state</p>
            <h2 className="mt-3 font-serif text-3xl font-bold text-white">This page could not be loaded.</h2>
            <p className="mx-auto mt-3 max-w-md text-white/50">{body}</p>
        </div>
    );
}

export function StateLinks({ path }: { path: string }) {
    if (isFirebaseConfigured()) return null;
    const base = path.endsWith("/") ? path : `${path}/`;
    return (
        <p className="mt-10 font-mono text-xs uppercase tracking-widest text-white/40">
            Review states:{" "}
            <a className="text-gold-300 hover:text-gold-200" href={base}>
                Ready
            </a>
            {" · "}
            <a className="text-gold-300 hover:text-gold-200" href={`${base}?view=empty`}>
                Empty
            </a>
            {" · "}
            <a className="text-gold-300 hover:text-gold-200" href={`${base}?view=error`}>
                Error
            </a>
        </p>
    );
}

export const PREVIEW_PAGES: Array<{ href: string; label: string }> = [
    { href: "/store/", label: "Store" },
    { href: "/store/hunted/", label: "HUNTED" },
    { href: "/store/fractured-ground/", label: "Fractured Ground" },
    { href: "/store/digital-ascent/", label: "Digital Ascent" },
    { href: "/store/demo-direct-sale/", label: "Direct-sale demo" },
    { href: "/store/cart/?demo=1", label: "Cart" },
    { href: "/store/checkout/?demo=1", label: "Checkout" },
    { href: "/store/checkout/success/", label: "Order success" },
    { href: "/store/checkout/cancel/", label: "Order canceled" },
    { href: "/account/sign-in/", label: "Sign in" },
    { href: "/account/sign-up/", label: "Sign up" },
    { href: "/account/finish-sign-in/", label: "Email-link landing" },
    { href: "/account/", label: "Account" },
    { href: "/account/orders/", label: "Orders" },
    { href: "/store/?view=empty", label: "Store empty state" },
    { href: "/store/?view=error", label: "Store error state" },
];

export function PreviewPageList() {
    if (isFirebaseConfigured()) return null;
    return (
        <nav className="mt-12">
            <p className="font-mono text-xs uppercase tracking-widest text-gold-400/70">Preview pages</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {PREVIEW_PAGES.map((page) => (
                    <li key={page.href}>
                        <a className="text-sm text-white/60 transition hover:text-gold-300" href={page.href}>
                            {page.label}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export function HomeLink() {
    return (
        <a href="/" className="mb-8 inline-flex text-xs font-mono uppercase tracking-wider text-white/50 transition hover:text-gold-300">
            Return to Home
        </a>
    );
}
