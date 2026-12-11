import { Suspense } from "react";
import type { Metadata } from "next";
import { SignUpScreen } from "@/components/auth/AccountScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Create account | AJ Ghost",
    robots: privateRobots(),
};

export default function SignUpPage() {
    return (
        <Suspense fallback={null}>
            <SignUpScreen />
        </Suspense>
    );
}
