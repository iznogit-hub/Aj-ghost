import { Suspense } from "react";
import type { Metadata } from "next";
import { CartScreen } from "@/components/store/StoreScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Cart | AJ Ghost",
    robots: privateRobots(),
};

export default function CartPage() {
    return (
        <Suspense fallback={null}>
            <CartScreen />
        </Suspense>
    );
}
