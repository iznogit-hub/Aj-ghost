import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getFunctions, type Functions } from "firebase/functions";
import { isFirebaseConfigured } from "@/lib/store/flags";

export type FirebaseServices = {
    app: FirebaseApp;
    auth: Auth;
    db: Firestore;
    functions: Functions;
};

let services: FirebaseServices | null = null;
let initError: string | null = null;

export function firebasePublicConfig() {
    return {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || undefined,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || undefined,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
    };
}

export function firebaseInitError(): string | null {
    return initError;
}

export function firebaseServices(): FirebaseServices | null {
    if (!isFirebaseConfigured()) return null;
    if (services) return services;
    try {
        const app = getApps()[0] ?? initializeApp(firebasePublicConfig());
        services = {
            app,
            auth: getAuth(app),
            db: getFirestore(app),
            functions: getFunctions(app, "us-central1"),
        };
        return services;
    } catch {
        initError = "Firebase could not be initialized.";
        return null;
    }
}

export function firebaseApp(): FirebaseApp | null {
    return firebaseServices()?.app ?? (getApps()[0] ? getApp() : null);
}
