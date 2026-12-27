import localFont from "next/font/local";

// Local files only. next/font/google has crashed Vercel production builds
// when Google CSS omitted a font-file suffix.
export const velvetDisplay = localFont({
    src: [
        { path: "./fonts/bodoni-moda-400-latin.woff2", weight: "400", style: "normal" },
        { path: "./fonts/bodoni-moda-600-latin.woff2", weight: "600", style: "normal" },
        { path: "./fonts/bodoni-moda-700-latin.woff2", weight: "700", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Georgia", "serif"],
});

export const velvetReading = localFont({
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

export const velvetLabel = localFont({
    src: [
        { path: "./fonts/cormorant-garamond-400-latin.woff2", weight: "400", style: "normal" },
        { path: "./fonts/cormorant-garamond-600-latin.woff2", weight: "600", style: "normal" },
        { path: "./fonts/cormorant-garamond-700-latin.woff2", weight: "700", style: "normal" },
        { path: "./fonts/cormorant-garamond-400-italic-latin.woff2", weight: "400", style: "italic" },
        { path: "./fonts/cormorant-garamond-700-italic-latin.woff2", weight: "700", style: "italic" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Georgia", "serif"],
});

export const VELVET_HERO_PATH = "/velvet-fracture/hero_velvet_fracture_1200x500.jpg";

export const VELVET_HERO_ALT =
    "AJ Ghost Velvet Fracture banner: Velvet Fracture beside the HUNTED, Digital Ascent and FRACTURED GROUND covers on cracked glass";

export const VELVET_OG_ALT =
    "AJ Ghost Velvet Fracture banner: Velvet Fracture beside the Digital Ascent, HUNTED and FRACTURED GROUND covers";

export const VELVET_OG_PATH = "/velvet-fracture/og_1200x630.jpg";
export const VELVET_OG_IMAGE = "https://ajghost.com/velvet-fracture/og_1200x630.jpg";

export const HUNTED_FREE_COPY_LINE =
    "Want your free copy? Like, subscribe, share, and message us FREE COPY.";

export const velvetButtonClass = `${velvetLabel.className} inline-block bg-[#6e1b34] px-[22px] py-[11px] text-[20px] font-bold uppercase leading-none tracking-[2px] text-[#f7f1ea] no-underline outline outline-1 outline-[#e8dcc8] outline-offset-4 hover:bg-[#962c4a]`;

export const velvetTextLinkClass = "text-[#e8dcc8] underline decoration-[#e8dcc8]/40 underline-offset-4 hover:text-[#f7f1ea]";

export const velvetHeadingClass = `${velvetDisplay.className} text-[28px] font-bold leading-[1.05] tracking-[0.5px] text-[#f7f1ea] sm:text-[34px]`;

export const velvetRuleClass = "mt-11 border-t border-[#3a1a3c] pt-[26px]";

export const velvetCoverClass = "mt-4 h-auto w-[180px] border border-[#e8dcc8] shadow-[0_6px_24px_rgba(0,0,0,0.6)]";
