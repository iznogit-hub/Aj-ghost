import localFont from "next/font/local";

export const vsDisplay = localFont({
    src: [
        { path: "../../components/pseo/fonts/barlow-condensed-700-latin.woff2", weight: "700", style: "normal" },
        { path: "../../components/pseo/fonts/barlow-condensed-800-latin.woff2", weight: "800", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Arial Narrow", "Arial", "sans-serif"],
    variable: "--font-vs-display",
});

export const vsReading = localFont({
    src: [
        { path: "../../components/pseo/fonts/lora-400-latin.woff2", weight: "400", style: "normal" },
        { path: "../../components/pseo/fonts/lora-700-latin.woff2", weight: "700", style: "normal" },
        { path: "../../components/pseo/fonts/lora-400-italic-latin.woff2", weight: "400", style: "italic" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["Georgia", "serif"],
    variable: "--font-vs-reading",
});

export const vsLabel = localFont({
    src: [
        { path: "../../components/pseo/fonts/space-mono-400-latin.woff2", weight: "400", style: "normal" },
        { path: "../../components/pseo/fonts/space-mono-700-latin.woff2", weight: "700", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false,
    fallback: ["ui-monospace", "monospace"],
    variable: "--font-vs-label",
});
