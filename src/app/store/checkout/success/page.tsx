import type { Metadata } from "next";
import { CheckoutResult } from "@/components/store/StoreScreens";
import { privateRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "Checkout | AJ Ghost",
    robots: privateRobots(),
};

export default function CheckoutSuccessPage() {
    return <CheckoutResult kind="success" />;
}
