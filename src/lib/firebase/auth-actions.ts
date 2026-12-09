import {
    EmailAuthProvider,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    isSignInWithEmailLink,
    linkWithCredential,
    linkWithPopup,
    sendPasswordResetEmail,
    sendSignInLinkToEmail,
    signInAnonymously,
    signInWithEmailAndPassword,
    signInWithEmailLink,
    signInWithPopup,
    signOut,
    type ActionCodeSettings,
    type User,
} from "firebase/auth";
import { firebaseServices } from "@/lib/firebase/client";

const EMAIL_KEY = "ajghost.emailForSignIn";
const LINK_MODE_KEY = "ajghost.emailLinkMode";

function auth() {
    const services = firebaseServices();
    if (!services) throw new Error("Firebase is not configured.");
    return services.auth;
}

export function finishSignInUrl(): string {
    return `${window.location.origin}/account/finish-sign-in/`;
}

function actionCode(): ActionCodeSettings {
    return { url: finishSignInUrl(), handleCodeInApp: true };
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(auth(), email, password);
}

export async function signUpWithEmail(email: string, password: string): Promise<void> {
    await createUserWithEmailAndPassword(auth(), email, password);
}

export async function signInWithGoogle(): Promise<void> {
    await signInWithPopup(auth(), new GoogleAuthProvider());
}

export async function signInAsGuest(): Promise<void> {
    await signInAnonymously(auth());
}

export async function sendEmailLink(email: string, mode: "sign-in" | "link"): Promise<void> {
    window.localStorage.setItem(EMAIL_KEY, email);
    window.localStorage.setItem(LINK_MODE_KEY, mode);
    await sendSignInLinkToEmail(auth(), email, actionCode());
}

export async function sendReset(email: string): Promise<void> {
    await sendPasswordResetEmail(auth(), email);
}

export function emailLinkPending(): boolean {
    if (typeof window === "undefined") return false;
    const services = firebaseServices();
    if (!services) return false;
    return isSignInWithEmailLink(services.auth, window.location.href);
}

export function storedEmailForLink(): string {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(EMAIL_KEY) || "";
}

export async function completeEmailLink(email: string): Promise<void> {
    const current = auth();
    const href = window.location.href;
    if (!isSignInWithEmailLink(current, href)) {
        throw new Error("This page is not an email sign-in link.");
    }
    const mode = window.localStorage.getItem(LINK_MODE_KEY);
    if (mode === "link" && current.currentUser?.isAnonymous) {
        const credential = EmailAuthProvider.credentialWithLink(email, href);
        await linkWithCredential(current.currentUser, credential);
    } else {
        await signInWithEmailLink(current, email, href);
    }
    window.localStorage.removeItem(EMAIL_KEY);
    window.localStorage.removeItem(LINK_MODE_KEY);
}

export async function linkEmailPassword(email: string, password: string): Promise<void> {
    const user = currentUser();
    await linkWithCredential(user, EmailAuthProvider.credential(email, password));
}

export async function linkGoogle(): Promise<void> {
    const user = currentUser();
    await linkWithPopup(user, new GoogleAuthProvider());
}

export async function signOutAccount(): Promise<void> {
    await signOut(auth());
}

function currentUser(): User {
    const user = auth().currentUser;
    if (!user) throw new Error("Sign in first.");
    return user;
}

export function authErrorMessage(error: unknown): string {
    const code = typeof error === "object" && error && "code" in error ? String((error as { code: string }).code) : "";
    switch (code) {
        case "auth/invalid-email":
            return "That email does not look valid.";
        case "auth/missing-password":
        case "auth/weak-password":
            return "Use a password of at least 6 characters.";
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "That email and password did not match.";
        case "auth/email-already-in-use":
        case "auth/credential-already-in-use":
            return "That email already has an account. Sign in to it instead.";
        case "auth/popup-closed-by-user":
            return "The sign-in window was closed.";
        case "auth/unauthorized-domain":
            return "This domain is not authorized for sign-in yet.";
        case "auth/operation-not-allowed":
            return "That sign-in method is not enabled.";
        case "auth/too-many-requests":
            return "Too many attempts. Wait a moment and try again.";
        default:
            return error instanceof Error ? error.message : "Something went wrong.";
    }
}
