"use client";

import { useEffect, useState } from "react";
import { DEMO_DIRECT_SALE } from "@/lib/store/catalog";
import { startCheckout } from "@/lib/firebase/checkout";
import type { CheckoutLine } from "@/lib/firebase/checkout";
import { authErrorMessage } from "@/lib/firebase/auth-actions";
import { primaryLinkClass, secondaryLinkClass, useDemoMode } from "@/components/store/chrome";
import { readDirectCart } from "@/lib/store/direct-cart";

const SAMPLE_LINE = { bookId: DEMO_DIRECT_SALE.id, quantity: 1, title: DEMO_DIRECT_SALE.title };

export function DemoCart() {
    const demo = useDemoMode();
    const [quantity, setQuantity] = useState(1);
    const [lines, setLines] = useState<CheckoutLine[]>([]);

    useEffect(() => {
        if (!demo) setLines(readDirectCart());
    }, [demo]);

    if (!demo) {
        return (
            <div className="glass-card rounded-3xl border border-gold-400/20 p-8">
                <h2 className="font-serif text-3xl font-bold">{lines.length ? "Cart" : "Your cart is empty."}</h2>
                <p className="mt-3 text-white/50">Books sold on this site will appear here. The current titles use BookFunnel or a retailer.</p>
                {lines.length ? (
                    <ul className="mt-6 space-y-2 text-sm text-white/70">
                        {lines.map((line) => (
                            <li key={line.bookId}>
                                {line.bookId} × {line.quantity}
                            </li>
                        ))}
                    </ul>
                ) : null}
                <a className={`${primaryLinkClass} mt-6`} href={lines.length ? "/store/checkout/" : "/store/"}>
                    {lines.length ? "Checkout" : "Back to the store"}
                </a>
            </div>
        );
    }

    return (
        <div className="glass-card rounded-3xl border border-dashed border-gold-400/40 p-6 md:p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-gold-300">Demo cart — not a purchase</p>
            <div className="mt-6 flex flex-col justify-between gap-4 border-t border-gold-400/10 pt-6 sm:flex-row sm:items-center">
                <div>
                    <h2 className="font-serif text-2xl font-bold">{SAMPLE_LINE.title}</h2>
                    <p className="mt-1 text-sm text-white/50">Not a real book. Price from Firestore. Nothing is charged.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button type="button" className={secondaryLinkClass} onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">
                        −
                    </button>
                    <span className="min-w-6 text-center font-mono text-gold-200">{quantity}</span>
                    <button type="button" className={secondaryLinkClass} onClick={() => setQuantity((value) => Math.min(10, value + 1))} aria-label="Increase quantity">
                        +
                    </button>
                </div>
            </div>
            <a className={`${primaryLinkClass} mt-8`} href="/store/checkout/?demo=1">
                Review checkout
            </a>
        </div>
    );
}

export function DemoCheckout() {
    const demo = useDemoMode();
    const [message, setMessage] = useState("");
    const [pending, setPending] = useState<"stripe" | "paypal" | null>(null);
    const [lines, setLines] = useState<CheckoutLine[]>([]);

    useEffect(() => {
        if (!demo) setLines(readDirectCart());
    }, [demo]);

    async function pay(provider: "stripe" | "paypal") {
        setMessage("");
        if (demo) {
            setMessage(provider === "stripe" ? "Preview: Stripe Checkout was not opened. No request was sent." : "Preview: PayPal was not opened. No request was sent.");
            return;
        }
        if (!lines.length) {
            setMessage("There is nothing to check out.");
            return;
        }
        setPending(provider);
        try {
            const url = await startCheckout(provider, lines);
            window.location.href = url;
        } catch (caught) {
            setMessage(authErrorMessage(caught));
        } finally {
            setPending(null);
        }
    }

    if (!demo) {
        return (
            <div className="glass-card rounded-3xl border border-gold-400/20 p-8">
                <h2 className="font-serif text-3xl font-bold">{lines.length ? "Checkout" : "Nothing to check out."}</h2>
                <p className="mt-3 max-w-xl text-white/50">
                    Stripe and PayPal run only for a future direct-sale book, and the price is read in Cloud Functions. None of the current books use this checkout.
                </p>
                {lines.length ? (
                    <ul className="mt-6 space-y-2 text-sm text-white/70">
                        {lines.map((line) => (
                            <li key={line.bookId}>
                                {line.bookId} × {line.quantity}
                            </li>
                        ))}
                    </ul>
                ) : null}
                {lines.length ? (
                    <div className="mt-6 flex flex-wrap gap-3">
                        <button type="button" className={primaryLinkClass} onClick={() => void pay("stripe")} disabled={pending !== null}>
                            {pending === "stripe" ? "Starting" : "Pay with Stripe"}
                        </button>
                        <button type="button" className={secondaryLinkClass} onClick={() => void pay("paypal")} disabled={pending !== null}>
                            {pending === "paypal" ? "Starting" : "Pay with PayPal"}
                        </button>
                    </div>
                ) : (
                    <a className={`${secondaryLinkClass} mt-6`} href="/store/checkout/?demo=1">
                        Review the demo checkout
                    </a>
                )}
                {message ? <p className="mt-3 text-sm text-gold-200">{message}</p> : null}
            </div>
        );
    }

    return (
        <div className="glass-card rounded-3xl border border-dashed border-gold-400/40 p-6 md:p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-gold-300">Demo checkout — no payment</p>
            <h2 className="mt-4 font-serif text-3xl font-bold">{DEMO_DIRECT_SALE.title}</h2>
            <p className="mt-2 text-sm text-white/50">{DEMO_DIRECT_SALE.description}</p>
            <p className="mt-6 font-mono text-sm text-white/70">Amount: price from Firestore. Not charged.</p>
            <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" className={primaryLinkClass} onClick={() => void pay("stripe")} disabled={pending !== null}>
                    {pending === "stripe" ? "Starting" : "Pay with Stripe"}
                </button>
                <button type="button" className={secondaryLinkClass} onClick={() => void pay("paypal")} disabled={pending !== null}>
                    {pending === "paypal" ? "Starting" : "Pay with PayPal"}
                </button>
            </div>
            <p className="mt-4 text-xs text-white/40">Preview mode does not contact Stripe or PayPal.</p>
            {message ? <p className="mt-3 text-sm text-gold-200">{message}</p> : null}
        </div>
    );
}
