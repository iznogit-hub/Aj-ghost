"use client";

import Image from "next/image";
import { useState } from "react";
import ReleaseGate from "@/components/store/ReleaseGate";
import { useAuthUser } from "@/components/auth/useAuthUser";
import { fieldClass, primaryLinkClass } from "@/components/store/chrome";
import { recordHuntedInLibrary, saveWaitlist } from "@/lib/firebase/data";
import { signInAsGuest } from "@/lib/firebase/auth-actions";
import { isFirebaseConfigured } from "@/lib/store/flags";
import type { StoreBook } from "@/lib/store/catalog";

function BookCover({ book }: { book: StoreBook }) {
    if (!book.coverUrl) {
        return (
            <div className="relative mx-auto mb-6 flex aspect-[2/3] w-full max-w-[260px] items-end overflow-hidden rounded-xl border border-gold-400/30 bg-navy-900 p-6 shadow-2xl">
                <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/80">Book {book.seriesOrder}</p>
                    <p className="mt-3 font-serif text-3xl font-bold leading-tight text-white">{book.coverTitle || book.title}</p>
                    <p className="mt-3 text-sm text-white/50">{book.series}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative mx-auto mb-6 aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-xl shadow-2xl">
            <Image src={book.coverUrl} alt={book.coverAlt} fill className="object-cover" sizes="260px" />
            <div className="pointer-events-none absolute inset-0 rounded-xl border border-gold-400/20" />
        </div>
    );
}

export function WaitlistForm({ bookId }: { bookId: string }) {
    const { user } = useAuthUser();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [pending, setPending] = useState(false);

    async function onSubmit(event: React.FormEvent) {
        event.preventDefault();
        setError("");
        setMessage("");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
            setError("Enter an email address.");
            return;
        }
        if (!isFirebaseConfigured()) {
            setMessage("Preview mode. This email was not saved.");
            return;
        }
        setPending(true);
        try {
            let uid = user?.source === "firebase" ? user.uid : "";
            if (!uid) {
                await signInAsGuest();
                const servicesUser = (await import("@/lib/firebase/client")).firebaseServices()?.auth.currentUser;
                uid = servicesUser?.uid || "";
            }
            if (!uid) throw new Error("Sign in to join the list.");
            await saveWaitlist(bookId, email, uid);
            setMessage("You're on the list.");
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "The list could not be saved.");
        } finally {
            setPending(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
            <label className="font-mono text-[10px] uppercase tracking-widest text-white/40" htmlFor={`notify-${bookId}`}>
                Notify me
            </label>
            <input
                id={`notify-${bookId}`}
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email"
                className={fieldClass}
                autoComplete="email"
            />
            <button type="submit" disabled={pending} className={primaryLinkClass}>
                {pending ? "Saving" : "Notify me"}
            </button>
            {message ? <p className="text-xs text-gold-200">{message}</p> : null}
            {error ? <p className="text-xs text-gold-200">{error}</p> : null}
        </form>
    );
}

function BuyLink({ href, label }: { href: string | null; label: string }) {
    if (!href) {
        return (
            <div>
                <button type="button" disabled className={`${primaryLinkClass} cursor-not-allowed opacity-60`}>
                    {label}
                </button>
                <p className="mt-2 text-xs text-white/45">Retailer link is not on file yet.</p>
            </div>
        );
    }
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={primaryLinkClass}>
            {label}
        </a>
    );
}

export function BookActions({ book }: { book: StoreBook }) {
    const { user } = useAuthUser();
    const [keep, setKeep] = useState(true);
    const [note, setNote] = useState("");

    if (book.offer === "free" && book.bookfunnelUrl) {
        return (
            <div>
                <a
                    href={book.bookfunnelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={primaryLinkClass}
                    onClick={() => {
                        if (!keep) return;
                        if (!isFirebaseConfigured() || user?.source !== "firebase") {
                            setNote("Preview mode does not save this to a library.");
                            return;
                        }
                        void recordHuntedInLibrary(user.uid).catch(() => {
                            setNote("The download opened. The library entry could not be saved.");
                        });
                    }}
                >
                    {book.actionLabel}
                </a>
                <label className="mt-3 flex items-center gap-2 text-xs text-white/50">
                    <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
                    Keep this in my library when I am signed in
                </label>
                {note ? <p className="mt-2 text-xs text-white/50">{note}</p> : null}
            </div>
        );
    }

    if (book.offer === "amazon") {
        return <BuyLink href={book.amazonUrl} label={book.actionLabel} />;
    }

    if (book.offer === "retail" && book.releaseDate) {
        return (
            <ReleaseGate
                releaseDate={book.releaseDate}
                timeZone={book.releaseTimeZone}
                upcoming={<WaitlistForm bookId={book.id} />}
                released={<BuyLink href={book.retailerUrl} label={book.actionLabel || "Buy"} />}
            />
        );
    }

    if (book.offer === "direct") {
        return (
            <div>
                <p className="mb-3 font-mono text-xs uppercase tracking-widest text-gold-300">SAMPLE</p>
                <p className="mb-4 text-sm text-white/50">Price from Firestore. This sample is not for sale.</p>
                <a href="/store/cart/?demo=1" className={primaryLinkClass}>
                    Review the demo cart
                </a>
            </div>
        );
    }

    return null;
}

export function BookCard({ book }: { book: StoreBook }) {
    return (
        <article className="glass-card group flex flex-col justify-between rounded-3xl border border-gold-400/20 p-6 transition duration-500 hover:border-gold-400/40 md:p-8">
            <div>
                <a href={book.sample ? "/store/demo-direct-sale/" : `/store/${book.slug}/`}>
                    <BookCover book={book} />
                </a>
                <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs uppercase tracking-widest text-gold-400/80">{book.seriesLabel}</span>
                    {book.badge ? (
                        <span className="rounded-full border border-gold-400/20 bg-navy-800 px-2.5 py-1 text-xs text-gold-300">{book.badge}</span>
                    ) : null}
                </div>
                <h2 className="font-serif text-2xl font-bold text-white">
                    <a href={book.sample ? "/store/demo-direct-sale/" : `/store/${book.slug}/`} className="transition hover:text-gold-300">
                        {book.title}
                    </a>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/50">{book.description}</p>
            </div>
            <div className="mt-6 border-t border-gold-400/10 pt-6">
                <BookActions book={book} />
            </div>
        </article>
    );
}

export function BookDetail({ book }: { book: StoreBook }) {
    return (
        <div className="grid items-start gap-10 md:grid-cols-[280px_1fr]">
            <BookCover book={book} />
            <div>
                <p className="font-mono text-xs uppercase tracking-widest text-gold-400/80">{book.seriesLabel}</p>
                <h1 className="mt-3 font-serif text-4xl font-bold text-white md:text-5xl">{book.title}</h1>
                {book.badge ? (
                    <p className="mt-4 inline-flex rounded-full border border-gold-400/20 bg-navy-800 px-2.5 py-1 text-xs text-gold-300">{book.badge}</p>
                ) : null}
                <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60">{book.description}</p>
                {book.formats.length ? <p className="mt-4 font-mono text-xs uppercase tracking-widest text-white/40">{book.formats.join(" · ")}</p> : null}
                <div className="mt-8">
                    <BookActions book={book} />
                </div>
            </div>
        </div>
    );
}
