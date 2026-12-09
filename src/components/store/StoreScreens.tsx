"use client";

import { useEffect, useState } from "react";
import { BookCard, BookDetail } from "@/components/store/BookView";
import { DemoCart, DemoCheckout } from "@/components/store/CartCheckout";
import {
    EmptyState,
    ErrorState,
    HomeLink,
    PageHeading,
    PreviewBanner,
    PreviewPageList,
    StateLinks,
    StoreShell,
    usePreviewView,
} from "@/components/store/chrome";
import { capturePayPal } from "@/lib/firebase/checkout";
import { listActiveBooks, readActiveBook, readOrder, type OrderSummary } from "@/lib/firebase/data";
import { bookBySlug, catalogBooks, DEMO_DIRECT_SALE, type StoreBook } from "@/lib/store/catalog";
import { isFirebaseConfigured } from "@/lib/store/flags";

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

export function StoreListing() {
    const view = usePreviewView();
    const configured = isFirebaseConfigured();
    const [books, setBooks] = useState<StoreBook[] | null>(configured ? null : catalogBooks());
    const [error, setError] = useState("");

    useEffect(() => {
        if (!configured) return;
        void listActiveBooks()
            .then(setBooks)
            .catch((caught) => setError(caught instanceof Error ? caught.message : "The shelf could not be loaded."));
    }, [configured]);

    let body: React.ReactNode;
    if (!configured && view === "error") {
        body = <ErrorState body="Preview example of an error. No request was made." />;
    } else if (!configured && view === "empty") {
        body = <EmptyState title="The shelf is empty." body="No active books were returned." />;
    } else if (error) {
        body = <ErrorState body={error} />;
    } else if (!books) {
        body = <p className="text-white/50">Loading the shelf.</p>;
    } else if (!books.length) {
        body = <EmptyState title="The shelf is empty." body="No active books were returned." />;
    } else {
        body = (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {books.map((book) => (
                    <BookCard key={book.id} book={book} />
                ))}
            </div>
        );
    }

    return (
        <Frame path="/store/">
            <PageHeading kicker="The Ryan Kane Series" title="The Ryan Kane Series" />
            {body}
            <PreviewPageList />
        </Frame>
    );
}

export function StoreDetail({ slug }: { slug: string }) {
    const view = usePreviewView();
    const configured = isFirebaseConfigured();
    const local = bookBySlug(slug);
    const [book, setBook] = useState<StoreBook | null>(slug === DEMO_DIRECT_SALE.slug || !configured ? local ?? null : null);
    const [error, setError] = useState("");
    const [missing, setMissing] = useState(!configured && !local);

    useEffect(() => {
        if (slug === DEMO_DIRECT_SALE.slug || !configured) return;
        void readActiveBook(slug)
            .then((next) => {
                setBook(next);
                setMissing(!next);
            })
            .catch((caught) => setError(caught instanceof Error ? caught.message : "This book could not be loaded."));
    }, [configured, slug]);

    let body: React.ReactNode;
    if (!configured && view === "error") body = <ErrorState body="Preview example of an error. No request was made." />;
    else if (!configured && view === "empty") body = <EmptyState title="This book is not listed." body="Nothing was loaded for this address." />;
    else if (error) body = <ErrorState body={error} />;
    else if (missing || (!book && (slug === DEMO_DIRECT_SALE.slug || !configured))) body = <EmptyState title="This book is not listed." body="Nothing was loaded for this address." />;
    else if (!book) body = <p className="text-white/50">Loading.</p>;
    else body = <BookDetail book={book} />;

    return <Frame path={`/store/${slug}/`}>{body}</Frame>;
}

export function CartScreen() {
    const view = usePreviewView();
    return (
        <Frame path="/store/cart/">
            <PageHeading kicker="Store" title="Cart" />
            {view === "error" ? <ErrorState body="Preview example of an error. No request was made." /> : null}
            {view === "empty" ? <EmptyState title="Your cart is empty." body="Nothing is waiting for checkout." /> : null}
            {view === "ready" ? <DemoCart /> : null}
        </Frame>
    );
}

export function CheckoutScreen() {
    const view = usePreviewView();
    return (
        <Frame path="/store/checkout/">
            <PageHeading kicker="Store" title="Checkout" />
            {view === "error" ? <ErrorState body="Preview example of an error. No request was made." /> : null}
            {view === "empty" ? <EmptyState title="Nothing to check out." body="There is no direct-sale book in this order." /> : null}
            {view === "ready" ? <DemoCheckout /> : null}
        </Frame>
    );
}

export function CheckoutResult({ kind }: { kind: "success" | "cancel" }) {
    const configured = isFirebaseConfigured();
    const [order, setOrder] = useState<OrderSummary | null>(null);
    const [error, setError] = useState("");
    const [ready, setReady] = useState(!configured);

    useEffect(() => {
        if (!configured) return;
        const params = new URLSearchParams(window.location.search);
        const orderId = params.get("orderId") || "";
        const paypalOrderId = params.get("token") || "";
        let stopped = false;
        void (async () => {
            try {
                if (kind === "success" && orderId && paypalOrderId && params.get("provider") === "paypal") {
                    await capturePayPal(orderId, paypalOrderId);
                }
                if (orderId) {
                    const next = await readOrder(orderId);
                    if (!stopped) setOrder(next);
                }
            } catch (caught) {
                if (!stopped) setError(caught instanceof Error ? caught.message : "The order could not be loaded.");
            } finally {
                if (!stopped) setReady(true);
            }
        })();
        return () => {
            stopped = true;
        };
    }, [configured, kind]);

    const path = kind === "success" ? "/store/checkout/success/" : "/store/checkout/cancel/";
    let body: React.ReactNode;
    if (!configured && kind === "cancel") {
        body = (
            <div className="glass-card rounded-3xl border border-dashed border-gold-400/40 p-8">
                <p className="font-mono text-xs uppercase tracking-widest text-gold-300">Demo cancel</p>
                <h2 className="mt-3 font-serif text-3xl font-bold">Checkout canceled.</h2>
                <p className="mt-3 text-white/50">No payment was started, and you were not charged.</p>
            </div>
        );
    } else if (!configured) {
        body = (
            <div className="glass-card rounded-3xl border border-dashed border-gold-400/40 p-8">
                <p className="font-mono text-xs uppercase tracking-widest text-gold-300">Demo success — not a purchase</p>
                <h2 className="mt-3 font-serif text-3xl font-bold">No order was created.</h2>
                <p className="mt-3 text-white/50">A BookFunnel link would appear here after a real payment. Nothing was charged.</p>
            </div>
        );
    } else if (!ready) {
        body = <p className="text-white/50">Loading the order.</p>;
    } else if (error) {
        body = <ErrorState body={error} />;
    } else if (kind === "cancel") {
        body = (
            <div className="glass-card rounded-3xl border border-gold-400/20 p-8">
                <h2 className="font-serif text-3xl font-bold">Checkout canceled.</h2>
                <p className="mt-3 text-white/50">You were not charged.</p>
            </div>
        );
    } else if (!order) {
        body = <EmptyState title="No order to show." body="Open this page from a finished checkout to see a receipt." />;
    } else {
        body = (
            <div className="glass-card rounded-3xl border border-gold-400/20 p-8">
                <p className="font-mono text-xs uppercase tracking-widest text-gold-400/80">{order.status}</p>
                <h2 className="mt-3 font-serif text-3xl font-bold">Order {order.id}</h2>
                <ul className="mt-4 space-y-2 text-sm text-white/70">
                    {order.items.map((item) => (
                        <li key={item.title}>
                            {item.title} × {item.quantity}
                        </li>
                    ))}
                </ul>
                {order.fulfillment.length ? (
                    <ul className="mt-6 space-y-2 text-sm">
                        {order.fulfillment.map((entry) => (
                            <li key={entry.title}>
                                {entry.bookfunnelUrl ? (
                                    <a className="text-gold-300 hover:text-gold-200" href={entry.bookfunnelUrl}>
                                        {entry.title}
                                    </a>
                                ) : (
                                    <span className="text-white/50">{entry.title} — delivery link is not on file.</span>
                                )}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-6 text-sm text-white/50">Delivery appears here after the payment is confirmed.</p>
                )}
            </div>
        );
    }

    return (
        <Frame path={path}>
            <PageHeading kicker="Store" title={kind === "success" ? "Checkout" : "Checkout canceled"} />
            {body}
        </Frame>
    );
}
