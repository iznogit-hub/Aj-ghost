import { Suspense } from "react";
import type { Metadata } from "next";
import { StoreListing } from "@/components/store/StoreScreens";
import { catalogRobots } from "@/lib/store/flags";

export const metadata: Metadata = {
    title: "The Ryan Kane Series | AJ Ghost",
    description: "HUNTED, Fractured Ground, and Digital Ascent.",
    robots: catalogRobots(),
};

export default function StorePage() {
    return (
        <Suspense fallback={null}>
            <StoreListing />
        </Suspense>
    );
}
