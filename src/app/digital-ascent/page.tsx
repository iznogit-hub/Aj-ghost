import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Barlow_Condensed, Bitter, Martian_Mono } from "next/font/google";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import { PreviewHeldBanner } from "@/components/pseo/PreviewHeldBanner";
import {
    AUTHOR_NAME,
    DIGITAL_ASCENT_ARC_URL,
    DIGITAL_ASCENT_TITLE,
    FRACTURED_GROUND_KINDLE_URL,
    FRACTURED_GROUND_REVIEW_URL,
    HUNTED_BOOKFUNNEL_URL,
    HUNTED_REVIEW_URL,
    HUNTED_TITLE,
    SERIES_NAME,
} from "@/lib/books";
import { OXBLOOD_BLOG_SLUG, OXBLOOD_LANDING_PATH, previewHeldVisible } from "@/lib/content/preview-hold";
import { siteUrl } from "@/lib/site";

const display = Barlow_Condensed({ subsets: ["latin"], weight: ["700"], display: "swap" });
const reading = Bitter({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const mono = Martian_Mono({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });

const title = "Digital Ascent is out now on BookSprout | AJ Ghost";
const description = "Read the Digital Ascent ARC on BookSprout. HUNTED is free on BookFunnel, and FRACTURED GROUND is on Kindle.";

const HUNTED_LINES = [
    "The envelope sat on the passenger seat. Accusing me. Taunting me.",
    "Why didn't I remember getting it?",
    "And I didn't remember any of it.",
] as const;

const QUESTIONS = [
    "Did Ryan build the trap, or did Skull plant the memories?",
    "Would you trust Claire, or Skull?",
    "Which moment made you stop and reread?",
] as const;

export const dynamic = "force-static";

export const metadata: Metadata = {
    title,
    description,
    authors: [{ name: AUTHOR_NAME }],
    alternates: { canonical: OXBLOOD_LANDING_PATH },
    robots: { index: false, follow: false },
    openGraph: {
        title,
        description,
        url: OXBLOOD_LANDING_PATH,
        siteName: AUTHOR_NAME,
        type: "website",
        images: [{ url: "/digital-ascent/oxblood-signal-header.jpg", width: 1200, height: 500, alt: "Oxblood Signal header: a dark room, a cyan laptop glow, and a closet ajar." }],
    },
    twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ["/digital-ascent/oxblood-signal-header.jpg"],
    },
};

const linkClass = "font-semibold text-[#8ae6f2] underline decoration-[#2fc9e0]/60 underline-offset-4";
const primaryClass = "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#2fc9e0] px-5 py-3 text-center text-sm font-bold text-[#130509] md:w-auto";
const quietClass = "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[#55202f] px-5 py-3 text-center text-sm font-bold text-[#8ae6f2] md:w-auto";

export default function DigitalAscentPage() {
    // Production always 404s. Remove this guard, and the noindex robots tag, before a real publish.
    if (!previewHeldVisible()) notFound();
    const base = siteUrl();

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${base}${OXBLOOD_LANDING_PATH}#webpage`,
                name: title,
                description,
                url: `${base}${OXBLOOD_LANDING_PATH}`,
                isPartOf: { "@type": "WebSite", name: AUTHOR_NAME, url: `${base}/` },
            },
            {
                "@type": "Book",
                name: DIGITAL_ASCENT_TITLE,
                author: { "@type": "Person", name: AUTHOR_NAME },
                description: "Ryan Kane Book Three. Out now as a free advance reader copy on BookSprout.",
                url: DIGITAL_ASCENT_ARC_URL,
            },
            {
                "@type": "Book",
                name: HUNTED_TITLE,
                author: { "@type": "Person", name: AUTHOR_NAME },
                description: "The Ryan Kane Series Prequel. Free on BookFunnel.",
                url: HUNTED_BOOKFUNNEL_URL,
            },
            {
                "@type": "Book",
                name: "FRACTURED GROUND",
                author: { "@type": "Person", name: AUTHOR_NAME },
                description: "The Ryan Kane Series. On Kindle.",
                url: FRACTURED_GROUND_KINDLE_URL,
            },
        ],
    };

    return (
        <PageShell currentPath={OXBLOOD_LANDING_PATH} width="narrow">
            <JsonLd data={jsonLd} />
            <PreviewHeldBanner />
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Digital Ascent" }]} />
            <article className="overflow-hidden rounded-3xl border border-[#55202f] bg-[#1f0910] text-[#f5f3f6]" style={{ fontFamily: reading.style.fontFamily }}>
                <img
                    src="/digital-ascent/oxblood-signal-header.jpg"
                    alt="Oxblood Signal header: a dark room, a cyan laptop glow, and a closet ajar."
                    width={1200}
                    height={500}
                    className="h-auto w-full"
                />
                <div className="px-4 py-6 md:px-8 md:py-8">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8ae6f2]" style={{ fontFamily: mono.style.fontFamily }}>
                        Out now on BookSprout
                    </p>
                    <h1 className="mt-3 text-4xl uppercase leading-[0.95] tracking-wide text-[#f5f3f6] md:text-6xl" style={{ fontFamily: display.style.fontFamily }}>
                        When the money vanishes, who will the world blame?
                    </h1>
                    <p className="mt-4 text-sm uppercase tracking-[0.14em] text-[#b9a0a6]" style={{ fontFamily: mono.style.fontFamily }}>
                        {DIGITAL_ASCENT_TITLE} · Ryan Kane Book Three · {SERIES_NAME}
                    </p>

                    <div className="mt-6 space-y-4 text-base leading-7 text-[#f5f3f6] md:text-[1.05rem] md:leading-8">
                        <p>
                            <a className={linkClass} href={DIGITAL_ASCENT_ARC_URL} target="_blank" rel="noopener noreferrer">Digital Ascent</a>, Ryan Kane Book Three, is out now on BookSprout as an advance reader copy, and you can read it free. Take it at your own pace. When you finish, an honest review on BookSprout is the most useful thing you can give it. Good, bad or mixed, a real opinion helps other readers the most. If you received a free copy, please say so in the review. If you would rather not review, that is fine too.
                        </p>
                        <p>
                            This is the book where Ryan&apos;s world stops being something he can outrun. The trauma he carries, the paranoia, and the questions about what he actually remembers are all still here, and they are sharper than ever.
                        </p>
                        <p>
                            New to Ryan? Start with <a className={linkClass} href={HUNTED_BOOKFUNNEL_URL} target="_blank" rel="noopener noreferrer">{HUNTED_TITLE}</a>, the series prequel, free on BookFunnel, or pick up <a className={linkClass} href={FRACTURED_GROUND_KINDLE_URL} target="_blank" rel="noopener noreferrer">FRACTURED GROUND</a> on Kindle.
                        </p>
                        <p>
                            If you&apos;ve read {HUNTED_TITLE} or FRACTURED GROUND, a quick review helps more than you&apos;d think. <a className={linkClass} href={HUNTED_REVIEW_URL} target="_blank" rel="noopener noreferrer">Review {HUNTED_TITLE}</a> or <a className={linkClass} href={FRACTURED_GROUND_REVIEW_URL} target="_blank" rel="noopener noreferrer">Review FRACTURED GROUND</a>.
                        </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-3 md:flex-row md:flex-wrap">
                        <a className={primaryClass} href={DIGITAL_ASCENT_ARC_URL} target="_blank" rel="noopener noreferrer">Read Digital Ascent free on BookSprout</a>
                        <a className={quietClass} href={HUNTED_BOOKFUNNEL_URL} target="_blank" rel="noopener noreferrer">Get HUNTED free on BookFunnel</a>
                        <a className={quietClass} href={FRACTURED_GROUND_KINDLE_URL} target="_blank" rel="noopener noreferrer">FRACTURED GROUND on Kindle</a>
                    </div>

                    <section className="mt-10 border-t border-[#55202f] pt-8">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#130509]" style={{ fontFamily: mono.style.fontFamily }}>
                            <span className="bg-[#2fc9e0] px-2 py-1">Signal 01 / 03</span>
                        </p>
                        <div className="mt-4 flex flex-col gap-5 md:flex-row">
                            <img
                                src="/digital-ascent/digital-ascent-cover.jpg"
                                alt="Cover of Digital Ascent by AJ Ghost, Ryan Kane Book Three"
                                width={1718}
                                height={2560}
                                className="mx-auto h-auto w-44 max-w-full border-2 border-[#2fc9e0] md:mx-0"
                            />
                            <div>
                                <h2 className="text-3xl uppercase leading-none tracking-wide" style={{ fontFamily: display.style.fontFamily }}>Digital Ascent</h2>
                                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#b9a0a6]" style={{ fontFamily: mono.style.fontFamily }}>AJ Ghost, Ryan Kane Book Three, out now on BookSprout</p>
                                <p className="mt-4 text-base leading-7 text-[#dcd2d6]">Ryan runs an investment fund that promises to free people from the big banks. Then he finds a hidden override buried deep in the code. Only Skull can activate it. If he does, the money won&apos;t move. It will disappear.</p>
                                <p className="mt-4 text-base leading-7 text-[#dcd2d6]">Every trail leads back to Ryan. Did he build it, or did Skull plant false memories to make him believe he did?</p>
                            </div>
                        </div>
                    </section>

                    <section className="mt-8 border-l-4 border-[#2fc9e0] bg-[#2e0f19] px-4 py-5" aria-labelledby="questions-title">
                        <h2 id="questions-title" className="text-[11px] uppercase tracking-[0.18em] text-[#b9a0a6]" style={{ fontFamily: mono.style.fontFamily }}>Three questions the book leaves you with</h2>
                        <ol className="mt-4 space-y-3">
                            {QUESTIONS.map((question, index) => (
                                <li key={question} className="flex gap-3 text-base leading-7">
                                    <span className="font-bold text-[#8ae6f2]" style={{ fontFamily: mono.style.fontFamily }}>{String(index + 1).padStart(2, "0")}</span>
                                    <span>{question}</span>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section className="mt-10 border-t border-[#55202f] pt-8">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ fontFamily: mono.style.fontFamily }}>
                            <span className="bg-[#2fc9e0] px-2 py-1 text-[#130509]">Signal 02 / 03</span>
                        </p>
                        <div className="mt-4 flex flex-col gap-5 md:flex-row">
                            <img
                                src="/haunted-cover.jpg"
                                alt="Cover of HUNTED by AJ Ghost, the Ryan Kane series prequel"
                                width={403}
                                height={600}
                                className="mx-auto h-auto w-40 max-w-full border-2 border-[#2fc9e0] md:mx-0"
                            />
                            <div>
                                <h2 className="text-3xl uppercase leading-none tracking-wide" style={{ fontFamily: display.style.fontFamily }}>{HUNTED_TITLE}</h2>
                                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#b9a0a6]" style={{ fontFamily: mono.style.fontFamily }}>The Ryan Kane Series Prequel, free on BookFunnel</p>
                                <p className="mt-4 italic text-[#dcd2d6]">He lost seven hours. Somebody else was awake for all of them.</p>
                                <p className="mt-4 text-base leading-7 text-[#dcd2d6]">Ryan Kane is living out of his car in Phoenix. He falls asleep under a tree and wakes up outside the car, with seven hours gone, calls placed from his own phone, and a plain white card he has never seen before. Free on BookFunnel.</p>
                                <a className={`${primaryClass} mt-5`} href={HUNTED_BOOKFUNNEL_URL} target="_blank" rel="noopener noreferrer">Get HUNTED free on BookFunnel</a>
                            </div>
                        </div>
                    </section>

                    <section className="mt-10 border-t border-[#55202f] pt-8">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ fontFamily: mono.style.fontFamily }}>
                            <span className="bg-[#2fc9e0] px-2 py-1 text-[#130509]">Signal 03 / 03</span>
                        </p>
                        <div className="mt-4 flex flex-col gap-5 md:flex-row">
                            <img
                                src="/fractured-ground.jpg"
                                alt="Cover of FRACTURED GROUND by AJ Ghost, a Ryan Kane novel"
                                width={3072}
                                height={5504}
                                className="mx-auto h-auto w-40 max-w-full border-2 border-[#2fc9e0] md:mx-0"
                            />
                            <div>
                                <h2 className="text-3xl uppercase leading-none tracking-wide" style={{ fontFamily: display.style.fontFamily }}>FRACTURED GROUND</h2>
                                <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#b9a0a6]" style={{ fontFamily: mono.style.fontFamily }}>The Ryan Kane Series, on Kindle</p>
                                <p className="mt-4 italic text-[#dcd2d6]">Rescue, or a better kind of trap?</p>
                                <p className="mt-4 text-base leading-7 text-[#dcd2d6]">Skull gives Ryan a job, a home, and a promise. The concern about Ryan&apos;s memory starts to sound like control.</p>
                                <a className={`${primaryClass} mt-5`} href={FRACTURED_GROUND_KINDLE_URL} target="_blank" rel="noopener noreferrer">FRACTURED GROUND on Kindle</a>
                            </div>
                        </div>
                    </section>

                    <section className="mt-10" aria-labelledby="lines-title">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[#8ae6f2]" style={{ fontFamily: mono.style.fontFamily }}>From the prequel</p>
                        <h2 id="lines-title" className="mt-2 text-3xl uppercase leading-none tracking-wide" style={{ fontFamily: display.style.fontFamily }}>Lines from {HUNTED_TITLE}</h2>
                        <div className="mt-5 space-y-4">
                            {HUNTED_LINES.map((line) => (
                                <blockquote key={line} className="border-l-4 border-[#2fc9e0] pl-4">
                                    <p className="text-xl italic leading-snug text-[#f5f3f6]">{line}</p>
                                    <footer className="mt-2 text-[11px] uppercase tracking-[0.16em] text-[#b9a0a6]" style={{ fontFamily: mono.style.fontFamily }}>{HUNTED_TITLE}</footer>
                                </blockquote>
                            ))}
                        </div>
                    </section>

                    <section className="mt-10 border-t border-[#55202f] pt-8">
                        <h2 className="text-3xl uppercase leading-none tracking-wide" style={{ fontFamily: display.style.fontFamily }}>Who do you think is guilty?</h2>
                        <p className="mt-4 text-base leading-7 text-[#dcd2d6]">Who do you think is guilty, and what made you decide?</p>
                        <p className="mt-4 text-base leading-7 text-[#dcd2d6]">Digital Ascent has no Amazon review page. An honest review on BookSprout is the one that helps it. Mention the free copy if you received one. Not reviewing is fine.</p>
                        <p className="mt-6 text-base leading-7">Happy Hunting.</p>
                        <p className="text-base font-bold">AJ Ghost</p>
                        <p className="mt-6 text-sm leading-6 text-[#b9a0a6]">
                            The same card is written up in the <Link className={linkClass} href={`/blog/${OXBLOOD_BLOG_SLUG}/`}>Oxblood Signal essay</Link>. An earlier note on the advance copy, without this plot card, is the <Link className={linkClass} href="/blog/digital-ascent-arc-booksprout/">Digital Ascent ARC post</Link>.
                        </p>
                    </section>
                </div>
            </article>
        </PageShell>
    );
}
