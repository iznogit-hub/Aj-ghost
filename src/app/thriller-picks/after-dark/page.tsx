import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/pseo/JsonLd";
import {
    MotelBookCard,
    MotelNeonBanner,
    MotelNeonButton,
    MotelNeonHeading,
    MotelNeonKicker,
    MotelNeonShell,
    MotelNeonTitle,
    MotelPassage,
    MotelStory,
} from "@/components/pseo/MotelNeon";
import { AUTHOR_NAME, SERIES_NAME } from "@/lib/books";
import { getContent, microbookById } from "@/lib/content/load";
import { PREVIEW_HELD_STATUS } from "@/lib/content/preview-hold";
import { isLive } from "@/lib/content/text";
import { getNow, siteUrl } from "@/lib/site";
import type { LandingPage } from "@/lib/content/types";

export const dynamic = "force-static";

const ROUTE = "/thriller-picks/after-dark/";

function pageNow(): LandingPage | undefined {
    const now = getNow();
    return getContent().landings.find((page) => page.route === ROUTE && page.pageKind === "promo_derived" && isLive(page, now));
}

export function generateMetadata(): Metadata {
    const page = pageNow();
    if (!page) return { title: "Not found", robots: { index: false, follow: false } };
    const held = page.status === PREVIEW_HELD_STATUS;
    return {
        title: page.title,
        description: page.metaDescription,
        authors: [{ name: AUTHOR_NAME }],
        alternates: { canonical: page.route },
        robots: held ? { index: false, follow: false } : { index: true, follow: true },
        openGraph: {
            title: page.title,
            description: page.metaDescription,
            type: "website",
            url: page.route,
            siteName: AUTHOR_NAME,
            images: page.ogImage ? [{ url: page.ogImage, width: 1200, height: 630, alt: "After Dark: Ryan Kane thrillers and a free short story." }] : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title: page.title,
            description: page.metaDescription,
            images: page.ogImage ? [page.ogImage] : undefined,
        },
    };
}

export default function AfterDarkPage() {
    const page = pageNow();
    if (!page) notFound();
    const held = page.status === PREVIEW_HELD_STATUS;
    const story = microbookById(page.microbookId);
    const storyLive = story && isLive(story, getNow()) ? story : undefined;
    const base = siteUrl();
    const huntedUrl = page.cta.urlTracked || page.cta.url;
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${base}${page.route}#webpage`,
                name: page.title,
                description: page.metaDescription,
                url: `${base}${page.route}`,
                isPartOf: { "@type": "WebSite", name: AUTHOR_NAME, url: `${base}/` },
            },
            ...page.ownBooks.map((book) => ({
                "@type": "Book",
                name: book.title,
                author: { "@type": "Person", name: AUTHOR_NAME },
                description: book.blurb,
                url: book.url.split("?")[0],
                bookSeries: { "@type": "BookSeries", name: SERIES_NAME },
            })),
            ...(storyLive
                ? [{
                    "@type": "ShortStory",
                    name: storyLive.title,
                    url: `${base}${storyLive.route}`,
                    author: { "@type": "Person", name: AUTHOR_NAME },
                    description: storyLive.logline,
                    isPartOf: { "@type": "BookSeries", name: SERIES_NAME },
                }]
                : []),
        ],
    };

    return (
        <MotelNeonShell>
            <JsonLd data={jsonLd} />
            {page.headerArt ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={page.headerArt}
                    alt="After Dark header: a neon arrow outside a motel at night, with a key in the foreground."
                    width={1600}
                    height={600}
                    className="mb-6 h-auto w-full rounded-2xl"
                />
            ) : null}
            {held ? <MotelNeonBanner /> : null}
            <p className="text-sm" style={{ color: "#928da0" }}>
                <Link href="/" className="underline decoration-[#ff4f9a]/40 underline-offset-4" style={{ color: "#ff86b8" }}>Home</Link>
                <span> / After Dark</span>
            </p>
            <div className="mt-4">
                <MotelNeonKicker>After dark</MotelNeonKicker>
            </div>
            <MotelNeonTitle>{page.h1}</MotelNeonTitle>
            <div className="mt-6 space-y-5 text-[1.05rem] leading-8" style={{ color: "#d3cfdb" }}>
                {page.intro.split(/\n\n+/).filter(Boolean).map((paragraph) => (
                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
            </div>
            {page.huntedHook.text ? (
                <blockquote className="mt-8 border-l-4 pl-4" style={{ borderColor: "#ff4f9a" }}>
                    <p className="text-2xl italic leading-snug">{page.huntedHook.text}</p>
                    <footer className="mt-2 text-[11px] uppercase tracking-[0.16em]" style={{ color: "#928da0" }}>HUNTED</footer>
                </blockquote>
            ) : null}

            <section className="mt-12" aria-labelledby="books-title">
                <MotelNeonHeading id="books-title">Start here: the Ryan Kane books</MotelNeonHeading>
                <div className="mt-6 space-y-6">
                    {page.ownBooks.map((book) => <MotelBookCard key={book.title} book={book} />)}
                </div>
            </section>

            <section className="mt-14" aria-labelledby="vacancy-title">
                <MotelNeonHeading id="vacancy-title">Read a free short story: Vacancy</MotelNeonHeading>
                <p className="mt-5 text-[1.05rem] leading-8" style={{ color: "#d3cfdb" }}>
                    Vacancy runs about four minutes. A motel night clerk writes a license plate on her wrist when a black sedan parks across from room fourteen.
                </p>
                {storyLive ? (
                    <>
                        <MotelStory title={storyLive.title} label={storyLive.label} body={storyLive.body} />
                        <p className="mt-4 text-sm leading-relaxed" style={{ color: "#928da0" }}>
                            This page embeds the story. Its canonical home is{" "}
                            <Link href={storyLive.route} className="underline decoration-[#ff4f9a]/40 underline-offset-4" style={{ color: "#ff86b8" }}>{storyLive.title}</Link>.
                        </p>
                    </>
                ) : null}
            </section>

            <section className="mt-14" aria-labelledby="sound-title">
                <MotelNeonHeading id="sound-title">How HUNTED sounds on the page</MotelNeonHeading>
                <p className="mt-5 text-[1.05rem] leading-8" style={{ color: "#d3cfdb" }}>
                    Two short passages from the book, so you can hear it before you download it. Both are quoted exactly as they appear in HUNTED.
                </p>
                <div className="mt-6 space-y-5">
                    {page.passages.map((passage) => <MotelPassage key={passage.text} passage={passage} />)}
                </div>
                <MotelNeonButton href={huntedUrl}>{page.cta.text}</MotelNeonButton>
            </section>

            {page.reviewLink ? (
                <section className="mt-14" aria-labelledby="review-title">
                    <MotelNeonHeading id="review-title">Leave an Honest Review</MotelNeonHeading>
                    <p className="mt-5 text-[1.05rem] leading-8" style={{ color: "#d3cfdb" }}>
                        Already read FRACTURED GROUND? An honest review on Amazon, even one line, helps other readers decide if it is for them.
                    </p>
                    <p className="mt-5">
                        <a
                            href={page.reviewLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-12 items-center justify-center rounded-full border px-5 py-3 text-sm font-semibold"
                            style={{ borderColor: "#ff4f9a", color: "#ff86b8" }}
                        >
                            {page.reviewLink.text}
                        </a>
                    </p>
                </section>
            ) : null}

            {page.linkCards.length ? (
                <section className="mt-14" aria-labelledby="more-title">
                    <MotelNeonHeading id="more-title">Keep reading</MotelNeonHeading>
                    <ul className="mt-6 space-y-3">
                        {page.linkCards.map((link) => (
                            <li key={link.url}>
                                <Link href={link.url} className="underline decoration-[#ff4f9a]/40 underline-offset-4" style={{ color: "#ff86b8" }}>
                                    {link.text || link.url}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </MotelNeonShell>
    );
}
