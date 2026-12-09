import type { CheckoutLine } from "@/lib/firebase/checkout";

const KEY = "ajghost.store.directCart";

export function readDirectCart(): CheckoutLine[] {
    if (typeof window === "undefined") return [];
    try {
        const parsed = JSON.parse(window.localStorage.getItem(KEY) || "[]") as unknown;
        if (!Array.isArray(parsed)) return [];
        return parsed
            .filter((item): item is { bookId: string; quantity: number } => {
                if (!item || typeof item !== "object") return false;
                const line = item as { bookId?: unknown; quantity?: unknown };
                return typeof line.bookId === "string" && typeof line.quantity === "number";
            })
            .map((item) => ({
                bookId: item.bookId,
                quantity: Math.min(10, Math.max(1, Math.trunc(item.quantity))),
            }))
            .slice(0, 10);
    } catch {
        return [];
    }
}

export function writeDirectCart(lines: CheckoutLine[]): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(KEY, JSON.stringify(lines.slice(0, 10)));
}
