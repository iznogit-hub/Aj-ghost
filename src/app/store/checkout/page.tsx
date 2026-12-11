import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutScreen } from "@/components/store/StoreScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Checkout | AJ Ghost",
    robots: privateRobots(),
};

export default function CheckoutPage() {
    return (
        <Suspense fallback={null}>
            <CheckoutScreen />
        </Suspense>
    );
}
