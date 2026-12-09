import type { Metadata } from "next";
import { CheckoutResult } from "@/components/store/StoreScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Checkout canceled | AJ Ghost",
    robots: privateRobots(),
};

export default function CheckoutCancelPage() {
    return <CheckoutResult kind="cancel" />;
}
