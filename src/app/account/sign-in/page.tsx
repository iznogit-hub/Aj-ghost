import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInScreen } from "@/components/auth/AccountScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Sign in | AJ Ghost",
    robots: privateRobots(),
};

export default function SignInPage() {
    return (
        <Suspense fallback={null}>
            <SignInScreen />
        </Suspense>
    );
}
