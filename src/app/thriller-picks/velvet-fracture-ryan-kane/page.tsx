import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    HUNTED_FREE_COPY_LINE,
    VELVET_HERO_ALT,
    VELVET_OG_ALT,
    VELVET_OG_IMAGE,
    velvetButtonClass,
    velvetCoverClass,
    velvetDisplay,
    velvetHeadingClass,
    velvetLabel,
    velvetReading,
    velvetRuleClass,
    velvetTextLinkClass,
} from "@/components/pseo/velvet-fracture";
import { AUTHOR_NAME, SERIES_NAME } from "@/lib/books";
import { getContent } from "@/lib/content/load";
import { livePathSet } from "@/lib/content/paths";
import { isLive } from "@/lib/content/text";
import { getNow, siteUrl } from "@/lib/site";
import type { LandingPage, OwnBook } from "@/lib/content/types";

export const dynamic = "force-static";

const ROUTE = "/thriller-picks/velvet-fracture-ryan-kane/";
const REVIEW_COPY = "Already read FRACTURED GROUND? An honest review on Amazon, even one line, helps other readers decide if it is for them.";
const BOOK_HEADINGS: Record<string, string> = {
    "Digital Ascent": "Digital Ascent: out now on Amazon",
    HUNTED: "HUNTED: The Ryan Kane Series Prequel",
    "FRACTURED GROUND": "FRACTURED GROUND",
};

function loadPage(): LandingPage | undefined {
    const now = getNow();
    return getContent().landings.find((page) => page.route === ROUTE && page.pageKind === "promo_derived" && isLive(page, now));
}

export function generateMetadata(): Metadata {
    const page = loadPage();
    if (!page) return { title: "Not found", robots: { index: false, follow: false } };
    const image = [{ url: VELVET_OG_IMAGE, width: 1200, height: 630, alt: VELVET_OG_ALT }];
    return {
        title: page.title,
        description: page.metaDescription,
        authors: [{ name: AUTHOR_NAME }],
        alternates: { canonical: page.route },
        robots: { index: true, follow: true },
        openGraph: {
            title: page.title,
            description: page.metaDescription,
            type: "website",
            url: page.route,
            siteName: AUTHOR_NAME,
            images: image,
        },
        twitter: {
            card: "summary_large_image",
            title: page.title,
            description: page.metaDescription,
            images: image,
        },
    };
}

function BookBlock({ book }: { book: OwnBook }) {
    return (
        <div className="mt-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={book.cover}
                alt={book.alt}
                width={600}
                height={900}
                className={velvetCoverClass}
            />
            <p className="mt-4 text-[17px] leading-[1.7] text-[#ece3e6] sm:text-[19px]">
                <strong className="font-bold text-[#f7f1ea]">{book.title}</strong>
                {book.kicker ? <span> ({book.kicker})</span> : null}
                {book.hook ? (
                    <>
                        <br />
                        <em className={`${velvetLabel.className} text-[1.15em] text-[#e2b8c4]`}>{book.hook}</em>
                    </>
                ) : null}
                {book.blurb ? (
                    <>
                        <br />
                        {book.blurb}
                    </>
                ) : null}
            </p>
            <p className="mt-4">
                <a className={velvetButtonClass} href={book.url} target="_blank" rel="noopener noreferrer">{book.cta}</a>
            </p>
            {book.title === "HUNTED" ? <p className="mt-4">{HUNTED_FREE_COPY_LINE}</p> : null}
        </div>
    );
}

export default function VelvetFractureRyanKanePage() {
    const page = loadPage();
    if (!page) notFound();
    const now = getNow();
    const live = livePathSet(getContent(), now);
    const links = page.linkCards.filter((link) => link.url.startsWith("/") && live.has(link.url));
    const base = siteUrl();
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
        ],
    };

    return (
        <PageShell currentPath={page.route} tone="velvet">
            <JsonLd data={jsonLd} />
            {page.headerArt ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={page.headerArt}
                    alt={VELVET_HERO_ALT}
                    width={1200}
                    height={500}
                    className="block h-auto w-full border-b border-[#3a1a3c]"
                />
            ) : null}
            <article className={`${velvetReading.className} mx-auto w-full max-w-[760px] px-6 pb-8 text-[17px] leading-[1.7] text-[#ece3e6] sm:text-[19px]`}>
                <div className="pt-6">
                    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Velvet Fracture" }]} />
                </div>
                <p className={`${velvetLabel.className} text-[15px] tracking-[1px] text-[#d8d2da]`}>{page.localAngle.label}</p>
                <h1 className={`${velvetDisplay.className} mb-[18px] mt-6 text-[42px] font-bold leading-[1.05] tracking-[0.5px] text-[#f7f1ea] sm:text-[58px]`}>{page.h1}</h1>
                <div className="space-y-4">
                    {page.intro.split(/\n\n+/).filter(Boolean).map((paragraph) => (
                        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                    ))}
                </div>

                {page.ownBooks.map((book) => (
                    <section key={book.title} className={velvetRuleClass}>
                        <h2 className={velvetHeadingClass}>{BOOK_HEADINGS[book.title] ?? book.title}</h2>
                        <BookBlock book={book} />
                    </section>
                ))}

                {page.reviewLink ? (
                    <section className={velvetRuleClass}>
                        <h2 className={velvetHeadingClass}>Leave an Honest Review</h2>
                        <p className="mt-4">{REVIEW_COPY}</p>
                        <p className="mt-4">
                            <a className={velvetButtonClass} href={page.reviewLink.url} target="_blank" rel="noopener noreferrer">{page.reviewLink.text}</a>
                        </p>
                    </section>
                ) : null}

                {links.length ? (
                    <section className={velvetRuleClass}>
                        <h2 className={velvetHeadingClass}>Keep reading</h2>
                        <ul className="mt-4 list-disc space-y-1.5 pl-5">
                            {links.map((link) => (
                                <li key={link.url}>
                                    <Link href={link.url} className={velvetTextLinkClass}>{link.text || link.url}</Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
            </article>
        </PageShell>
    );
}
