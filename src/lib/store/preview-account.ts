export type PreviewAccount = {
    uid: "preview-reader";
    email: string;
    displayName: string;
    isAnonymous: boolean;
    providers: string[];
};

const KEY = "ajghost.preview.account";
export const PREVIEW_ACCOUNT_EVENT = "ajghost-preview-account";

export function readPreviewAccount(): PreviewAccount | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.sessionStorage.getItem(KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as PreviewAccount;
        if (!parsed || parsed.uid !== "preview-reader" || typeof parsed.email !== "string") return null;
        return {
            uid: "preview-reader",
            email: parsed.email,
            displayName: typeof parsed.displayName === "string" ? parsed.displayName : "",
            isAnonymous: parsed.isAnonymous === true,
            providers: Array.isArray(parsed.providers) ? parsed.providers.filter((item) => typeof item === "string") : [],
        };
    } catch {
        return null;
    }
}

export function writePreviewAccount(account: PreviewAccount | null): void {
    if (typeof window === "undefined") return;
    if (!account) window.sessionStorage.removeItem(KEY);
    else window.sessionStorage.setItem(KEY, JSON.stringify(account));
    window.dispatchEvent(new Event(PREVIEW_ACCOUNT_EVENT));
}
