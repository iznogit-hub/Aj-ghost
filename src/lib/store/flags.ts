/** Store and account navigation stays hidden unless this is exactly "true". */
export function isStoreNavEnabled(): boolean {
    return process.env.NEXT_PUBLIC_STORE_ENABLED === "true";
}

/** Auth and Firestore stay in preview mode until the public web config is present. */
export function isFirebaseConfigured(): boolean {
    return Boolean(
        process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
            process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
            process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
            process.env.NEXT_PUBLIC_FIREBASE_APP_ID
    );
}

export function privateRobots(): { index: false; follow: false } {
    return { index: false, follow: false };
}

export function catalogRobots(): { index: boolean; follow: boolean } {
    return isStoreNavEnabled() ? { index: true, follow: true } : { index: false, follow: false };
}
