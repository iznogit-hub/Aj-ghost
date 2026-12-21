import localFont from "next/font/local";
import { Andada_Pro, Bodoni_Moda } from "next/font/google";

export const winterDisplay = Bodoni_Moda({
    subsets: ["latin"],
    weight: ["600", "700"],
    display: "swap",
});

export const winterReading = Andada_Pro({
    subsets: ["latin"],
    weight: ["400", "700"],
    display: "swap",
});

// Google's Inconsolata CSS can omit a font-file suffix, which crashes next/font/google.
export const winterLabel = localFont({
    src: "./fonts/inconsolata-latin.woff2",
    weight: "500 700",
    display: "swap",
    adjustFontFallback: false,
    fallback: ["ui-monospace", "monospace"],
});

export const WINTER_HERO_ALT =
    "AJ Ghost, Last Seating: a candlelit dining room on a winter night with snow falling and a frosted frame";

export const WINTER_OG_ALT =
    "AJ Ghost winter banner: the Digital Ascent cover beside HUNTED and FRACTURED GROUND on a snowy dining room table";

export const winterButtonClass = `${winterLabel.className} inline-block bg-[#e3c48a] px-5 py-[11px] text-[16px] font-bold uppercase leading-none tracking-[2px] text-[#14110a] no-underline hover:bg-[#ecd7a8]`;

export const winterTextLinkClass = "text-[#e3c48a] underline decoration-[#e3c48a]/40 underline-offset-4 hover:text-[#f5efe6]";

export const winterHeadingClass = `${winterDisplay.className} text-[25px] font-bold leading-[1.15] text-[#f5efe6] sm:text-[30px]`;

export const winterRuleClass = "mt-11 border-t border-[#2b3142] pt-[26px]";
