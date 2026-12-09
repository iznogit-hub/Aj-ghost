import { httpsCallable } from "firebase/functions";
import { firebaseServices } from "@/lib/firebase/client";

export type CheckoutLine = { bookId: string; quantity: number };

export async function startCheckout(provider: "stripe" | "paypal", items: CheckoutLine[]): Promise<string> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const callable = httpsCallable<
        { provider: "stripe" | "paypal"; items: CheckoutLine[]; origin: string },
        { url?: string }
    >(services.functions, "createCheckout");
    const result = await callable({ provider, items, origin: window.location.origin });
    if (!result.data.url) throw new Error("Checkout did not return a payment link.");
    return result.data.url;
}

export async function capturePayPal(orderId: string, paypalOrderId: string): Promise<void> {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    const callable = httpsCallable(services.functions, "capturePayPalOrder");
    await callable({ orderId, paypalOrderId });
}
