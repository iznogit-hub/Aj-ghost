"use client";

import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { firebaseInitError, firebaseServices } from "@/lib/firebase/client";
import { syncUserProfile } from "@/lib/firebase/data";
import { isFirebaseConfigured } from "@/lib/store/flags";
import { PREVIEW_ACCOUNT_EVENT, readPreviewAccount } from "@/lib/store/preview-account";

export type AccountUser = {
    uid: string;
    email: string;
    displayName: string;
    isAnonymous: boolean;
    providers: string[];
    source: "firebase" | "preview";
};

export function useAuthUser() {
    const configured = isFirebaseConfigured();
    const [ready, setReady] = useState(false);
    const [user, setUser] = useState<AccountUser | null>(null);
    const [profileError, setProfileError] = useState<string | null>(null);

    useEffect(() => {
        if (!configured) {
            const sync = () => {
                const preview = readPreviewAccount();
                setUser(
                    preview
                        ? {
                              uid: preview.uid,
                              email: preview.email,
                              displayName: preview.displayName,
                              isAnonymous: preview.isAnonymous,
                              providers: preview.providers,
                              source: "preview",
                          }
                        : null
                );
                setReady(true);
            };
            sync();
            window.addEventListener(PREVIEW_ACCOUNT_EVENT, sync);
            return () => window.removeEventListener(PREVIEW_ACCOUNT_EVENT, sync);
        }

        const services = firebaseServices();
        if (!services) {
            setProfileError(firebaseInitError() || "Firebase could not be initialized.");
            setReady(true);
            return;
        }

        return onAuthStateChanged(services.auth, (firebaseUser) => {
            if (!firebaseUser) {
                setUser(null);
                setReady(true);
                return;
            }
            setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email || "",
                displayName: firebaseUser.displayName || "",
                isAnonymous: firebaseUser.isAnonymous,
                providers: firebaseUser.providerData.map((entry) => entry.providerId),
                source: "firebase",
            });
            setReady(true);
            void syncUserProfile(firebaseUser).catch(() => {
                setProfileError("Signed in, but the profile could not be saved.");
            });
        });
    }, [configured]);

    return { configured, ready, user, profileError };
}
