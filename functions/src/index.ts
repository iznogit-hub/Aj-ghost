import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore, type DocumentSnapshot } from "firebase-admin/firestore";
import { defineSecret, defineString } from "firebase-functions/params";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import { setGlobalOptions } from "firebase-functions/v2";
import Stripe from "stripe";
import { centsToDecimal, decimalToCents } from "./money";

setGlobalOptions({ region: "us-central1", maxInstances: 10 });

initializeApp();
const db = getFirestore();

const STRIPE_SECRET_KEY = defineSecret("STRIPE_SECRET_KEY");
const STRIPE_WEBHOOK_SECRET = defineSecret("STRIPE_WEBHOOK_SECRET");
const PAYPAL_CLIENT_ID = defineSecret("PAYPAL_CLIENT_ID");
const PAYPAL_CLIENT_SECRET = defineSecret("PAYPAL_CLIENT_SECRET");
const PAYPAL_WEBHOOK_ID = defineSecret("PAYPAL_WEBHOOK_ID");
const PAYPAL_ENV = defineString("PAYPAL_ENV", { default: "sandbox" });

const BOOK_ID = /^[a-z0-9-]{1,64}$/;
const MAX_ITEMS = 10;
const MAX_QUANTITY = 10;

type Provider = "stripe" | "paypal";

type DirectBook = {
    id: string;
    title: string;
    slug: string;
    priceCents: number;
    currency: string;
};

type OrderItem = {
    bookId: string;
    title: string;
    slug: string;
    quantity: number;
    unitAmountCents: number;
    currency: string;
};

function paypalBase(): string {
    return PAYPAL_ENV.value() === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

function assertOrigin(origin: unknown): string {
    if (typeof origin !== "string" || origin.length > 200) {
        throw new HttpsError("invalid-argument", "Invalid return address.");
    }
    let url: URL;
    try {
        url = new URL(origin);
    } catch {
        throw new HttpsError("invalid-argument", "Invalid return address.");
    }
    const host = url.hostname.toLowerCase();
    const local = host === "localhost" || host === "127.0.0.1";
    const named = host === "ajghost.com" || host === "www.ajghost.com" || host === "aj-ghost-sooty.vercel.app";
    const preview = host.startsWith("aj-ghost") && host.endsWith(".vercel.app");
    if (local && (url.protocol === "http:" || url.protocol === "https:")) return url.origin;
    if ((named || preview) && url.protocol === "https:") return url.origin;
    throw new HttpsError("invalid-argument", "That return address is not allowed.");
}

function stripeClient(): Stripe {
    const key = STRIPE_SECRET_KEY.value();
    if (!key) throw new HttpsError("failed-precondition", "Stripe is not configured.");
    return new Stripe(key, { apiVersion: "2025-08-27.basil" });
}

async function loadDirectBook(bookId: string): Promise<DirectBook> {
    if (!BOOK_ID.test(bookId)) {
        throw new HttpsError("invalid-argument", "Unknown book.");
    }
    const snap = await db.collection("books").doc(bookId).get();
    if (!snap.exists) {
        throw new HttpsError("not-found", "That book is not for sale here.");
    }
    const data = snap.data() ?? {};
    if (data.active !== true || data.sample === true || data.offer !== "direct") {
        throw new HttpsError("failed-precondition", "That book is not sold directly on this site.");
    }
    if (typeof data.priceCents !== "number" || !Number.isInteger(data.priceCents) || data.priceCents <= 0 || data.priceCents > 1_000_000) {
        throw new HttpsError("failed-precondition", "This book has no direct-sale price.");
    }
    if (typeof data.currency !== "string" || !/^[a-z]{3}$/.test(data.currency)) {
        throw new HttpsError("failed-precondition", "This book has no currency.");
    }
    const title = typeof data.title === "string" && data.title.length <= 200 ? data.title : "Book";
    const slug = typeof data.slug === "string" && BOOK_ID.test(data.slug) ? data.slug : snap.id;
    return { id: snap.id, title, slug, priceCents: data.priceCents, currency: data.currency };
}

async function priceCart(rawItems: unknown): Promise<{ items: OrderItem[]; currency: string; amountTotalCents: number }> {
    if (!Array.isArray(rawItems) || rawItems.length < 1 || rawItems.length > MAX_ITEMS) {
        throw new HttpsError("invalid-argument", "Add between 1 and 10 books.");
    }
    const items: OrderItem[] = [];
    for (const raw of rawItems) {
        if (!raw || typeof raw !== "object") {
            throw new HttpsError("invalid-argument", "Invalid cart item.");
        }
        const bookId = (raw as { bookId?: unknown }).bookId;
        const quantity = (raw as { quantity?: unknown }).quantity;
        if (typeof bookId !== "string" || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
            throw new HttpsError("invalid-argument", "Invalid cart item.");
        }
        const book = await loadDirectBook(bookId);
        items.push({
            bookId: book.id,
            title: book.title,
            slug: book.slug,
            quantity,
            unitAmountCents: book.priceCents,
            currency: book.currency,
        });
    }
    const currency = items[0].currency;
    if (items.some((item) => item.currency !== currency)) {
        throw new HttpsError("failed-precondition", "Books in one order must use the same currency.");
    }
    const amountTotalCents = items.reduce((sum, item) => sum + item.unitAmountCents * item.quantity, 0);
    if (!Number.isSafeInteger(amountTotalCents) || amountTotalCents <= 0) {
        throw new HttpsError("failed-precondition", "This order has no chargeable total.");
    }
    return { items, currency, amountTotalCents };
}

async function markOrderPaid(orderId: string, source: { providerRef: string; amountCents: number; currency: string }): Promise<void> {
    const ref = db.collection("orders").doc(orderId);
    await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return;
        const order = snap.data() ?? {};
        const items = Array.isArray(order.items) ? (order.items as OrderItem[]) : [];
        const privateSnaps: DocumentSnapshot[] = [];
        for (const item of items) {
            privateSnaps.push(await tx.get(db.collection("bookPrivate").doc(String(item.bookId || ""))));
        }
        if (order.status === "paid") return;
        const expected = order.amountTotalCents;
        const currency = typeof order.currency === "string" ? order.currency.toLowerCase() : "";
        if (expected !== source.amountCents || currency !== source.currency.toLowerCase()) {
            tx.update(ref, {
                status: "failed",
                failureReason: "amount_mismatch",
                updatedAt: FieldValue.serverTimestamp(),
            });
            return;
        }
        const entries = items.map((item, index) => {
            const url = privateSnaps[index]?.get("bookfunnelUrl");
            return {
                bookId: item.bookId,
                title: item.title,
                bookfunnelUrl: typeof url === "string" && url.startsWith("https://") && url.length <= 500 ? url : null,
            };
        });
        tx.update(ref, {
            status: "paid",
            paidAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
            providerRef: source.providerRef,
            fulfillment: {
                status: entries.some((entry) => entry.bookfunnelUrl) ? "ready" : "unavailable",
                entries,
            },
        });
    });
}

let paypalToken: { value: string; expiresAt: number } | null = null;

async function paypalAccessToken(): Promise<string> {
    const now = Date.now();
    if (paypalToken && paypalToken.expiresAt > now + 30_000) return paypalToken.value;
    const id = PAYPAL_CLIENT_ID.value();
    const secret = PAYPAL_CLIENT_SECRET.value();
    if (!id || !secret) throw new HttpsError("failed-precondition", "PayPal is not configured.");
    const response = await fetch(`${paypalBase()}/v1/oauth2/token`, {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
    });
    if (!response.ok) throw new HttpsError("internal", "PayPal authentication failed.");
    const json = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) throw new HttpsError("internal", "PayPal authentication failed.");
    paypalToken = { value: json.access_token, expiresAt: now + (json.expires_in ?? 300) * 1000 };
    return json.access_token;
}

async function paypalFetch(path: string, init: { method: string; body?: unknown }): Promise<{ ok: boolean; status: number; json: Record<string, unknown> }> {
    const token = await paypalAccessToken();
    const response = await fetch(`${paypalBase()}${path}`, {
        method: init.method,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
    const json = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    return { ok: response.ok, status: response.status, json };
}

function paypalCertIsSafe(certUrl: string): boolean {
    try {
        const url = new URL(certUrl);
        return url.protocol === "https:" && (url.hostname === "paypal.com" || url.hostname.endsWith(".paypal.com"));
    } catch {
        return false;
    }
}

function captureAmount(order: Record<string, unknown>): { amountCents: number; currency: string; customId: string } | null {
    const units = order.purchase_units;
    if (!Array.isArray(units) || !units[0] || typeof units[0] !== "object") return null;
    const unit = units[0] as Record<string, unknown>;
    const customId = typeof unit.custom_id === "string" ? unit.custom_id : "";
    const payments = unit.payments;
    if (!payments || typeof payments !== "object") return null;
    const captures = (payments as { captures?: unknown }).captures;
    if (!Array.isArray(captures) || !captures[0] || typeof captures[0] !== "object") return null;
    const capture = captures[0] as { status?: unknown; amount?: { currency_code?: unknown; value?: unknown } };
    if (capture.status !== "COMPLETED" || !capture.amount) return null;
    if (typeof capture.amount.value !== "string" || typeof capture.amount.currency_code !== "string") return null;
    const amountCents = decimalToCents(capture.amount.value);
    if (amountCents === null) return null;
    return { amountCents, currency: capture.amount.currency_code.toLowerCase(), customId };
}

async function createPendingOrder(uid: string, email: string | null, provider: Provider, priced: { items: OrderItem[]; currency: string; amountTotalCents: number }): Promise<string> {
    const ref = db.collection("orders").doc();
    await ref.set({
        uid,
        email,
        status: "pending",
        provider,
        currency: priced.currency,
        amountTotalCents: priced.amountTotalCents,
        items: priced.items,
        fulfillment: { status: "pending", entries: [] },
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        paidAt: null,
    });
    return ref.id;
}

export const createCheckout = onCall({ invoker: "public", secrets: [STRIPE_SECRET_KEY, PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET] }, async (request) => {
    if (!request.auth) {
        throw new HttpsError("unauthenticated", "Sign in, or continue as a guest, before checkout.");
    }
    const data = (request.data ?? {}) as { provider?: unknown; items?: unknown; origin?: unknown };
    if (data.provider !== "stripe" && data.provider !== "paypal") {
        throw new HttpsError("invalid-argument", "Choose Stripe or PayPal.");
    }
    const origin = assertOrigin(data.origin);
    const priced = await priceCart(data.items);
    const email = typeof request.auth.token.email === "string" ? request.auth.token.email : null;
    const orderId = await createPendingOrder(request.auth.uid, email, data.provider, priced);
    const orderRef = db.collection("orders").doc(orderId);

    try {
        if (data.provider === "stripe") {
            const stripe = stripeClient();
            const session = await stripe.checkout.sessions.create({
                mode: "payment",
                client_reference_id: orderId,
                customer_email: email ?? undefined,
                success_url: `${origin}/store/checkout/success/?orderId=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${origin}/store/checkout/cancel/?orderId=${orderId}`,
                metadata: { orderId, uid: request.auth.uid },
                line_items: priced.items.map((item) => ({
                    quantity: item.quantity,
                    price_data: {
                        currency: item.currency,
                        unit_amount: item.unitAmountCents,
                        product_data: { name: item.title },
                    },
                })),
            });
            if (!session.url) throw new HttpsError("internal", "Stripe did not return a checkout URL.");
            await orderRef.update({ stripeSessionId: session.id, updatedAt: FieldValue.serverTimestamp() });
            return { orderId, url: session.url };
        }

        const created = await paypalFetch("/v2/checkout/orders", {
            method: "POST",
            body: {
                intent: "CAPTURE",
                purchase_units: [
                    {
                        custom_id: orderId,
                        description: "AJ Ghost",
                        amount: {
                            currency_code: priced.currency.toUpperCase(),
                            value: centsToDecimal(priced.amountTotalCents),
                        },
                    },
                ],
                payment_source: {
                    paypal: {
                        experience_context: {
                            brand_name: "AJ Ghost",
                            shipping_preference: "NO_SHIPPING",
                            user_action: "PAY_NOW",
                            return_url: `${origin}/store/checkout/success/?orderId=${orderId}&provider=paypal`,
                            cancel_url: `${origin}/store/checkout/cancel/?orderId=${orderId}`,
                        },
                    },
                },
            },
        });
        if (!created.ok || typeof created.json.id !== "string") {
            throw new HttpsError("internal", "PayPal did not create an order.");
        }
        const links = Array.isArray(created.json.links) ? created.json.links : [];
        const approve = links.find((link) => {
            if (!link || typeof link !== "object") return false;
            const rel = (link as { rel?: string }).rel;
            return rel === "payer-action" || rel === "approve";
        }) as { href?: string } | undefined;
        if (!approve?.href || !approve.href.startsWith("https://")) {
            throw new HttpsError("internal", "PayPal did not return an approval URL.");
        }
        await orderRef.update({ paypalOrderId: created.json.id, updatedAt: FieldValue.serverTimestamp() });
        return { orderId, url: approve.href };
    } catch (error) {
        await orderRef.update({ status: "failed", updatedAt: FieldValue.serverTimestamp() });
        if (error instanceof HttpsError) throw error;
        throw new HttpsError("internal", "Checkout could not be started.");
    }
});

export const capturePayPalOrder = onCall({ invoker: "public", secrets: [PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET] }, async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Sign in to finish PayPal checkout.");
    const data = (request.data ?? {}) as { orderId?: unknown; paypalOrderId?: unknown };
    if (typeof data.orderId !== "string" || typeof data.paypalOrderId !== "string") {
        throw new HttpsError("invalid-argument", "Missing PayPal order.");
    }
    const snap = await db.collection("orders").doc(data.orderId).get();
    if (!snap.exists || snap.get("uid") !== request.auth.uid) {
        throw new HttpsError("not-found", "Order not found.");
    }
    if (snap.get("provider") !== "paypal" || snap.get("paypalOrderId") !== data.paypalOrderId) {
        throw new HttpsError("permission-denied", "That PayPal order does not match.");
    }
    if (snap.get("status") === "paid") return { orderId: data.orderId, status: "paid" };

    let paypalOrder = await paypalFetch(`/v2/checkout/orders/${encodeURIComponent(data.paypalOrderId)}`, { method: "GET" });
    if (!paypalOrder.ok) throw new HttpsError("internal", "PayPal order could not be read.");
    if (paypalOrder.json.status === "APPROVED") {
        paypalOrder = await paypalFetch(`/v2/checkout/orders/${encodeURIComponent(data.paypalOrderId)}/capture`, { method: "POST", body: {} });
        if (!paypalOrder.ok) throw new HttpsError("internal", "PayPal capture failed.");
    }
    const captured = captureAmount(paypalOrder.json);
    if (!captured || captured.customId !== data.orderId) {
        throw new HttpsError("failed-precondition", "PayPal has not captured this payment.");
    }
    await markOrderPaid(data.orderId, {
        providerRef: data.paypalOrderId,
        amountCents: captured.amountCents,
        currency: captured.currency,
    });
    return { orderId: data.orderId, status: "paid" };
});

export const stripeWebhook = onRequest({ cors: false, invoker: "public", secrets: [STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET] }, async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    const signature = req.header("stripe-signature");
    const secret = STRIPE_WEBHOOK_SECRET.value();
    if (!signature || !secret) {
        res.status(400).send("Missing signature.");
        return;
    }
    let event: Stripe.Event;
    try {
        event = stripeClient().webhooks.constructEvent(req.rawBody, signature, secret);
    } catch {
        res.status(400).send("Invalid signature.");
        return;
    }

    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId || session.client_reference_id;
        if (orderId && session.payment_status === "paid" && typeof session.amount_total === "number" && session.currency) {
            await markOrderPaid(orderId, {
                providerRef: session.id,
                amountCents: session.amount_total,
                currency: session.currency,
            });
        }
    }

    if (event.type === "checkout.session.expired") {
        const session = event.data.object as Stripe.Checkout.Session;
        const orderId = session.metadata?.orderId || session.client_reference_id;
        if (orderId) {
            const ref = db.collection("orders").doc(orderId);
            await db.runTransaction(async (tx) => {
                const snap = await tx.get(ref);
                if (snap.exists && snap.get("status") === "pending") {
                    tx.update(ref, { status: "canceled", updatedAt: FieldValue.serverTimestamp() });
                }
            });
        }
    }

    res.status(200).json({ received: true });
});

export const paypalWebhook = onRequest({ cors: false, invoker: "public", secrets: [PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, PAYPAL_WEBHOOK_ID] }, async (req, res) => {
    if (req.method !== "POST") {
        res.status(405).send("Method Not Allowed");
        return;
    }
    const webhookId = PAYPAL_WEBHOOK_ID.value();
    const certUrl = req.header("paypal-cert-url") || "";
    if (!webhookId || !paypalCertIsSafe(certUrl)) {
        res.status(400).send("Invalid webhook.");
        return;
    }
    const verify = await paypalFetch("/v1/notifications/verify-webhook-signature", {
        method: "POST",
        body: {
            auth_algo: req.header("paypal-auth-algo"),
            cert_url: certUrl,
            transmission_id: req.header("paypal-transmission-id"),
            transmission_sig: req.header("paypal-transmission-sig"),
            transmission_time: req.header("paypal-transmission-time"),
            webhook_id: webhookId,
            webhook_event: req.body,
        },
    });
    if (!verify.ok || verify.json.verification_status !== "SUCCESS") {
        res.status(400).send("Invalid signature.");
        return;
    }

    const event = req.body as { event_type?: string; resource?: Record<string, unknown> };
    if (event.event_type === "PAYMENT.CAPTURE.COMPLETED" && event.resource) {
        const related = event.resource.supplementary_data as { related_ids?: { order_id?: string } } | undefined;
        const paypalOrderId = related?.related_ids?.order_id;
        const amount = event.resource.amount as { currency_code?: string; value?: string } | undefined;
        const customId = typeof event.resource.custom_id === "string" ? event.resource.custom_id : "";
        const amountCents = amount?.value ? decimalToCents(amount.value) : null;
        if (paypalOrderId && amountCents !== null && amount?.currency_code) {
            let orderId = customId;
            if (!orderId) {
                const found = await db.collection("orders").where("paypalOrderId", "==", paypalOrderId).limit(1).get();
                orderId = found.docs[0]?.id ?? "";
            }
            if (orderId) {
                const snap = await db.collection("orders").doc(orderId).get();
                if (snap.exists && snap.get("paypalOrderId") === paypalOrderId) {
                    await markOrderPaid(orderId, {
                        providerRef: paypalOrderId,
                        amountCents,
                        currency: amount.currency_code,
                    });
                }
            }
        }
    }

    res.status(200).json({ received: true });
});
