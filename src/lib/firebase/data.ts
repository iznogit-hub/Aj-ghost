import type { User } from "firebase/auth";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from "firebase/firestore";
import { firebaseServices } from "@/lib/firebase/client";
import { mapFirestoreBook, type StoreBook } from "@/lib/store/catalog";

const ALLOWED_PROVIDERS = new Set(["password", "google.com", "anonymous", "emailLink"]);

export async function syncUserProfile(user: User): Promise<void> {
    const services = firebaseServices();
    if (!services) return;
    const providers = user.providerData
        .map((entry) => entry.providerId)
        .filter((provider) => ALLOWED_PROVIDERS.has(provider));
    if (user.isAnonymous && !providers.includes("anonymous")) providers.push("anonymous");
    const profile = {
        displayName: (user.displayName || "").slice(0, 80),
        email: user.email || "",
        photoURL: user.photoURL && user.photoURL.startsWith("https://") ? user.photoURL.slice(0, 2048) : "",
        isAnonymous: user.isAnonymous,
        providers: providers.slice(0, 4),
    };
    const ref = doc(services.db, "users", user.uid);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
        await setDoc(ref, { ...profile, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
        return;
    }
    await updateDoc(ref, { ...profile, updatedAt: serverTimestamp() });
}

export async function listActiveBooks(): Promise<StoreBook[]> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const books = query(collection(services.db, "books"), where("active", "==", true), orderBy("seriesOrder", "asc"));
    const snap = await getDocs(books);
    return snap.docs
        .map((entry) => mapFirestoreBook(entry.id, entry.data()))
        .filter((book): book is StoreBook => book !== null && book.active && !book.sample);
}

export async function readActiveBook(slug: string): Promise<StoreBook | null> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const snap = await getDoc(doc(services.db, "books", slug));
    if (!snap.exists()) return null;
    const book = mapFirestoreBook(snap.id, snap.data());
    if (!book || !book.active || book.sample) return null;
    return book;
}

export async function saveWaitlist(bookId: string, email: string, uid: string): Promise<void> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const ref = doc(services.db, "waitlist", `${uid}_${bookId}`);
    const existing = await getDoc(ref);
    if (existing.exists()) {
        await updateDoc(ref, { email });
        return;
    }
    await setDoc(ref, {
        bookId,
        email,
        uid,
        createdAt: serverTimestamp(),
    });
}

export async function recordHuntedInLibrary(uid: string): Promise<void> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const ref = doc(services.db, "users", uid, "library", "hunted");
    const existing = await getDoc(ref);
    if (existing.exists()) return;
    await setDoc(ref, {
        bookId: "hunted",
        title: "HUNTED",
        source: "bookfunnel",
        createdAt: serverTimestamp(),
    });
}

export type LibraryEntry = { bookId: string; title: string; source: string };

export async function listLibrary(uid: string): Promise<LibraryEntry[]> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const snap = await getDocs(collection(services.db, "users", uid, "library"));
    return snap.docs.map((entry) => {
        const data = entry.data();
        return {
            bookId: typeof data.bookId === "string" ? data.bookId : entry.id,
            title: typeof data.title === "string" ? data.title : entry.id,
            source: typeof data.source === "string" ? data.source : "",
        };
    });
}

export type OrderSummary = {
    id: string;
    status: string;
    currency: string;
    amountTotalCents: number;
    items: Array<{ title: string; quantity: number }>;
    fulfillment: Array<{ title: string; bookfunnelUrl: string | null }>;
};

export async function listOrders(uid: string): Promise<OrderSummary[]> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const orders = query(collection(services.db, "orders"), where("uid", "==", uid), orderBy("createdAt", "desc"));
    const snap = await getDocs(orders);
    return snap.docs.map((entry) => mapOrder(entry.id, entry.data()));
}

export async function readOrder(orderId: string): Promise<OrderSummary | null> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const snap = await getDoc(doc(services.db, "orders", orderId));
    if (!snap.exists()) return null;
    return mapOrder(snap.id, snap.data());
}

function mapOrder(id: string, data: Record<string, unknown>): OrderSummary {
    const items = Array.isArray(data.items)
        ? data.items
              .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
              .map((item) => ({
                  title: typeof item.title === "string" ? item.title : "Book",
                  quantity: typeof item.quantity === "number" ? item.quantity : 1,
              }))
        : [];
    const fulfillmentRaw = data.fulfillment as { entries?: unknown } | undefined;
    const entries = Array.isArray(fulfillmentRaw?.entries) ? fulfillmentRaw.entries : [];
    return {
        id,
        status: typeof data.status === "string" ? data.status : "pending",
        currency: typeof data.currency === "string" ? data.currency : "",
        amountTotalCents: typeof data.amountTotalCents === "number" ? data.amountTotalCents : 0,
        items,
        fulfillment: entries
            .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
            .map((item) => ({
                title: typeof item.title === "string" ? item.title : "Book",
                bookfunnelUrl: typeof item.bookfunnelUrl === "string" ? item.bookfunnelUrl : null,
            })),
    };
}
