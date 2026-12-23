import localFont from "next/font/local";

// Local files only. next/font/google has crashed Vercel production builds
// when Google CSS omitted a font-file suffix.
export const solsticeDisplay = localFont({
    src: [
        { path: "./fonts/barlow-condensed-700-latin.woff2", weight: "700", style: "normal" },
        { path: "./fonts/barlow-condensed-800-latin.woff2", weight: "800", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Arial Narrow", "Arial", "sans-serif"],
});

export const solsticeReading = localFont({
    src: [
        { path: "./fonts/lora-400-latin.woff2", weight: "400", style: "normal" },
        { path: "./fonts/lora-700-latin.woff2", weight: "700", style: "normal" },
        { path: "./fonts/lora-400-italic-latin.woff2", weight: "400", style: "italic" },
        { path: "./fonts/lora-700-italic-latin.woff2", weight: "700", style: "italic" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Georgia", "serif"],
});

export const solsticeLabel = localFont({
    src: [
        { path: "./fonts/space-mono-400-latin.woff2", weight: "400", style: "normal" },
        { path: "./fonts/space-mono-700-latin.woff2", weight: "700", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["ui-monospace", "monospace"],
});

export const SOLSTICE_HERO_ALT =
    "AJ Ghost Midnight Solstice banner: SILENT NIGHTS, DARKER SECRETS beside the Digital Ascent, HUNTED and FRACTURED GROUND covers on a frost-lit stage";

export const SOLSTICE_OG_ALT =
    "AJ Ghost Midnight Solstice banner: SILENT NIGHTS, DARKER SECRETS beside the Digital Ascent, HUNTED and FRACTURED GROUND covers";

export const SOLSTICE_OG_PATH = "/silent-nights/og_1200x630.jpg";
export const SOLSTICE_OG_IMAGE = "https://ajghost.com/silent-nights/og_1200x630.jpg";

export const HUNTED_FREE_COPY_LINE =
    "Want your free copy? Like, subscribe, share, and message us FREE COPY.";

export const solsticeButtonClass = `${solsticeDisplay.className} inline-block bg-[#d8a85a] px-5 py-[11px] text-[16px] font-extrabold uppercase leading-none tracking-[2px] text-[#0b1413] no-underline outline outline-1 outline-[#d8a85a] outline-offset-4 hover:bg-[#f0d29c]`;

export const solsticeTextLinkClass = "text-[#f0d29c] underline decoration-[#f0d29c]/40 underline-offset-4 hover:text-[#f3ece0]";

export const solsticeHeadingClass = `${solsticeDisplay.className} text-[28px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#f3ece0] sm:text-[34px]`;

export const solsticeRuleClass = "mt-11 border-t border-[#26423f] pt-[26px]";

export const solsticeCoverClass = "mt-4 h-auto w-[180px] border border-[#d8a85a] shadow-[0_6px_24px_rgba(0,0,0,0.6)]";
