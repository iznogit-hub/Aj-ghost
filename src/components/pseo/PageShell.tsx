import type { ReactNode } from "react";
import Footer from "@/sections/Footer";
import Navbar from "@/sections/Navbar";
import { GeoHint } from "@/components/pseo/GeoHint";

/** Amazon launch pages hide the footer BookFunnel giveaway. The download stays on every other page. */
const AMAZON_LAUNCH_PATHS = new Set([
    "/thriller-picks/the-hunter/",
    "/blog/ryan-becomes-the-hunter/",
    "/thriller-picks/every-kindness/",
    "/blog/every-kindness-has-a-price/",
]);

export function PageShell({
    children,
    currentPath,
    width = "wide",
}: {
    children: ReactNode;
    currentPath: string;
    width?: "wide" | "narrow";
}) {
    const measure = width === "narrow" ? "max-w-3xl" : "max-w-5xl";
    const showBookfunnelGiveaway = !AMAZON_LAUNCH_PATHS.has(currentPath);
    return (
        <div className="min-h-screen bg-navy-950 text-white selection:bg-gold-400 selection:text-navy-950">
            <Navbar />
            <main className="px-4 pb-8 pt-28 sm:px-6 md:pt-32">
                <div className={`mx-auto w-full ${measure}`}>
                    <GeoHint currentPath={currentPath} />
                    {children}
                </div>
            </main>
            <Footer showBookfunnelGiveaway={showBookfunnelGiveaway} />
        </div>
    );
}
