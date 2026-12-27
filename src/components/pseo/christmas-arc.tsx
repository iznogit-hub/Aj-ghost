import localFont from "next/font/local";

// Local files only. next/font/google has crashed Vercel production builds
// when Google CSS omitted a font-file suffix.
export const christmasDisplay = localFont({
    src: [
        { path: "./fonts/barlow-condensed-700-latin.woff2", weight: "700", style: "normal" },
        { path: "./fonts/barlow-condensed-800-latin.woff2", weight: "800", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Arial Narrow", "Arial", "sans-serif"],
});

export const christmasReading = localFont({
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

export const christmasLabel = localFont({
    src: [
        { path: "./fonts/space-mono-400-latin.woff2", weight: "400", style: "normal" },
        { path: "./fonts/space-mono-700-latin.woff2", weight: "700", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["ui-monospace", "monospace"],
});

export const CHRISTMAS_ARC_HERO_PATH = "/christmas-arc/hero_christmas_arc_1200x500.jpg";

export const CHRISTMAS_ARC_HERO_ALT =
    "AJ Ghost Evergreen Hearth banner: A Christmas ARC Invitation, DIGITAL ASCENT, Ryan Kane, Book Three, By AJ Ghost, beside the Digital Ascent cover, under a Christmas garland";

export const CHRISTMAS_ARC_OG_ALT =
    "AJ Ghost Evergreen Hearth banner: DIGITAL ASCENT AND THE RYAN KANE SERIES beside the HUNTED, Digital Ascent and FRACTURED GROUND covers, Out now on Amazon and Free ARC on BookSprout";

export const CHRISTMAS_ARC_OG_PATH = "/christmas-arc/og_1200x630.jpg";
export const CHRISTMAS_ARC_OG_IMAGE = "https://ajghost.com/christmas-arc/og_1200x630.jpg";

export const HUNTED_FREE_COPY_LINE =
    "Want your free copy? Like, subscribe, share, and message us FREE COPY.";

export const DIGITAL_ASCENT_ARC_CTA = "Get Your Free ARC on BookSprout";

export const ARC_REVIEW_NOTE =
    "Read the free advance reader copy? When you finish, please Leave an Honest Review on BookSprout. Good, bad or mixed, an honest review helps other readers decide if the book is for them. Reviews are optional, and nothing is offered in return. If you received a free review copy, please say so in your review.";

export const christmasButtonClass = `${christmasDisplay.className} inline-block bg-[#e3b25a] px-[22px] py-[11px] text-[19px] font-extrabold uppercase leading-none tracking-[2px] text-[#0b0c0a] no-underline outline outline-1 outline-[#e3b25a] outline-offset-4 hover:bg-[#f3d38f]`;

export const christmasArcButtonClass = `${christmasDisplay.className} inline-block bg-[#8e1b24] px-[22px] py-[11px] text-[19px] font-extrabold uppercase leading-none tracking-[2px] text-[#f8f1e3] no-underline outline outline-1 outline-[#e3b25a] outline-offset-4 hover:bg-[#a3242e]`;

export const christmasReviewButtonClass = `${christmasDisplay.className} inline-block border-2 border-[#e3b25a] bg-transparent px-5 py-[9px] text-[19px] font-extrabold uppercase leading-none tracking-[2px] text-[#f3d38f] no-underline hover:text-[#f8f1e3]`;

export const christmasTextLinkClass = "text-[#f3d38f] underline decoration-[#f3d38f]/40 underline-offset-4 hover:text-[#f8f1e3]";

export const christmasHeadingClass = `${christmasDisplay.className} text-[28px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#f8f1e3] sm:text-[34px]`;

export const christmasRuleClass = "mt-11 border-t border-[#3a2a22] pt-[26px]";

export const christmasCoverClass = "mt-4 h-auto w-[180px] border-2 border-[#e3b25a] shadow-[0_6px_24px_rgba(0,0,0,0.6)]";
