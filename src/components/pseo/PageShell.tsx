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
    "/thriller-picks/winter-night-thrillers/",
    "/blog/winter-night-reading-ryan-kane/",
    "/thriller-picks/silent-nights-darker-secrets/",
    "/blog/silent-nights-darker-secrets-ryan-kane/",
    "/thriller-picks/velvet-fracture-ryan-kane/",
    "/blog/velvet-fracture-psychological-thrillers-ryan-kane/",
    "/thriller-picks/digital-ascent-christmas-arc/",
    "/blog/christmas-arc-digital-ascent-ryan-kane/",
]);

export function PageShell({
    children,
    currentPath,
    width = "wide",
    tone = "site",
}: {
    children: ReactNode;
    currentPath: string;
    width?: "wide" | "narrow";
    tone?: "site" | "winter" | "solstice" | "velvet" | "hearth" | "teamvs";
}) {
    const measure = width === "narrow" ? "max-w-3xl" : "max-w-5xl";
    const showBookfunnelGiveaway = tone === "winter" || tone === "solstice" || tone === "velvet" || tone === "hearth" || tone === "teamvs" ? false : !AMAZON_LAUNCH_PATHS.has(currentPath);
    if (tone === "winter") {
        return (
            <div className="min-h-screen bg-[#07090f] text-[#ddd6c8] selection:bg-[#e3c48a] selection:text-[#14110a]">
                <Navbar />
                <main className="pb-16 pt-28 md:pt-32">
                    {children}
                </main>
                <Footer showBookfunnelGiveaway={false} />
            </div>
        );
    }
    if (tone === "solstice") {
        return (
            <div className="min-h-screen bg-[#060c0b] text-[#dce7e4] selection:bg-[#d8a85a] selection:text-[#0b1413]">
                <Navbar />
                <main className="pb-16 pt-28 md:pt-32">
                    {children}
                </main>
                <Footer showBookfunnelGiveaway={false} />
            </div>
        );
    }
    if (tone === "velvet") {
        return (
            <div className="min-h-screen bg-[#0b080d] text-[#ece3e6] selection:bg-[#e8dcc8] selection:text-[#0b080d]">
                <Navbar />
                <main className="pb-16 pt-28 md:pt-32">
                    {children}
                </main>
                <Footer showBookfunnelGiveaway={false} />
            </div>
        );
    }
    if (tone === "hearth") {
        return (
            <div className="min-h-screen bg-[#0b0c0a] text-[#efe6d6] selection:bg-[#e3b25a] selection:text-[#0b0c0a]">
                <Navbar />
                <main className="pb-16 pt-28 md:pt-32">
                    {children}
                </main>
                <Footer showBookfunnelGiveaway={false} />
            </div>
        );
    }
    if (tone === "teamvs") {
        return (
            <div className="team-vs min-h-screen bg-[#030a1a] text-[#fdf8e8] selection:bg-[#e6c04e] selection:text-[#030a1a]">
                <Navbar />
                <main className="pb-16 pt-28 md:pt-32">
                    {children}
                </main>
                <Footer showBookfunnelGiveaway={false} />
            </div>
        );
    }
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
