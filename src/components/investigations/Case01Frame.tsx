import { Anton, Bebas_Neue, Courier_Prime, Oswald, Share_Tech_Mono, Source_Serif_4 } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/case01-quest.css";

const anton = Anton({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-anton" });
const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-bebas" });
const courier = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], display: "swap", variable: "--font-courier" });
const oswald = Oswald({ subsets: ["latin"], display: "swap", variable: "--font-oswald" });
const sourceSerif = Source_Serif_4({
    subsets: ["latin"],
    style: ["normal", "italic"],
    display: "swap",
    variable: "--font-source-serif",
});
const shareTech = Share_Tech_Mono({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-share-tech" });

const fonts = [anton, bebas, courier, oswald, sourceSerif, shareTech].map((font) => font.variable).join(" ");

export function Case01Frame({ children }: { children: ReactNode }) {
    return <div className={`quest-root ${fonts}`}>{children}</div>;
}
