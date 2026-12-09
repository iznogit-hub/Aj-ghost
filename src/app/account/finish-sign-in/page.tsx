import { Suspense } from "react";
import type { Metadata } from "next";
import { FinishSignInScreen } from "@/components/auth/AccountScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Email link | AJ Ghost",
    robots: privateRobots(),
};

export default function FinishSignInPage() {
    return (
        <Suspense fallback={null}>
            <FinishSignInScreen />
        </Suspense>
    );
}
