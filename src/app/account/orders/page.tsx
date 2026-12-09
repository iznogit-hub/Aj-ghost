import { Suspense } from "react";
import type { Metadata } from "next";
import { OrdersScreen } from "@/components/auth/AccountScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Orders | AJ Ghost",
    robots: privateRobots(),
};

export default function OrdersPage() {
    return (
        <Suspense fallback={null}>
            <OrdersScreen />
        </Suspense>
    );
}