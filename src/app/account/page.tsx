import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountScreen } from "@/components/auth/AccountScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Account | AJ Ghost",
    robots: privateRobots(),
};

export default function AccountPage() {
    return (
        <Suspense fallback={null}>
            <AccountScreen />
        </Suspense>
    );
}
