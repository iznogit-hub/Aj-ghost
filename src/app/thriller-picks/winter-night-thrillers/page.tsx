import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    WINTER_HERO_ALT,
    WINTER_OG_ALT,
    winterButtonClass,
    winterDisplay,
    winterHeadingClass,
    winterLabel,
    winterReading,
    winterRuleClass,
    winterTextLinkClass,
} from "@/components/pseo/winter-snow";
import { AUTHOR_NAME, SERIES_NAME } from "@/lib/books";
import { getContent } from "@/lib/content/load";
import { livePathSet } from "@/lib/content/paths";
import { isLive } from "@/lib/content/text";
import { getNow, siteUrl } from "@/lib/site";
import type { LandingPage, OwnBook } from "@/lib/content/types";

export const dynamic = "force-static";

const ROUTE = "/thriller-picks/winter-night-thrillers/";
const REVIEW_COPY = "Already read FRACTURED GROUND? An honest review on Amazon, even one line, helps other readers decide if it is for them.";

function loadPage(): LandingPage | undefined {
    const now = getNow();
    return getContent().landings.find((page) => page.route === ROUTE && page.pageKind === "promo_derived" && isLive(page, now));
}

export function generateMetadata(): Metadata {
    const page = loadPage();
    if (!page) return { title: "Not found", robots: { index: false, follow: false } };
    const image = page.ogImage
        ? [{ url: page.ogImage, width: 1200, height: 675, alt: WINTER_OG_ALT }]
        : undefined;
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
                className="h-auto w-[180px] border border-[#8a7344] shadow-[0_6px_24px_rgba(0,0,0,0.6)]"
            />
            <p className="mt-4 text-[17px] leading-[1.65] text-[#ddd6c8] sm:text-[19px]">
                <strong className="font-bold text-[#f5efe6]">{book.title}</strong>
                {book.kicker ? <span> ({book.kicker})</span> : null}
                {book.hook ? (
                    <>
                        <br />
                        <em className="text-[#f0d7a8]">{book.hook}</em>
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
                <a className={winterButtonClass} href={book.url} target="_blank" rel="noopener noreferrer">{book.cta}</a>
            </p>
        </div>
    );
}

export default function WinterNightThrillersPage() {
    const page = loadPage();
    if (!page) notFound();
    const now = getNow();
    const live = livePathSet(getContent(), now);
    const links = page.linkCards.filter((link) => link.url.startsWith("/") && live.has(link.url));
    const ascent = page.ownBooks.find((book) => book.title === "Digital Ascent");
    const series = page.ownBooks.filter((book) => book.title !== "Digital Ascent");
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
        <PageShell currentPath={page.route} tone="winter">
            <JsonLd data={jsonLd} />
            {page.headerArt ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={page.headerArt}
                    alt={WINTER_HERO_ALT}
                    width={1200}
                    height={500}
                    className="block h-auto w-full border-b border-[#2b3142]"
                />
            ) : null}
            <article className={`${winterReading.className} mx-auto w-full max-w-[760px] px-6 pb-8 text-[17px] leading-[1.65] text-[#ddd6c8] sm:text-[19px]`}>
                <div className="pt-6">
                    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Winter Night Thrillers" }]} />
                </div>
                <p className={`${winterLabel.className} text-[13px] uppercase tracking-[4px] text-[#e3c48a]`}>{page.localAngle.label}</p>
                <h1 className={`${winterDisplay.className} mb-[18px] mt-6 text-[32px] font-bold leading-[1.15] text-[#f5efe6] sm:text-[42px]`}>{page.h1}</h1>
                <div className="space-y-4">
                    {page.intro.split(/\n\n+/).filter(Boolean).map((paragraph) => (
                        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                    ))}
                </div>

                {ascent ? (
                    <section className={winterRuleClass}>
                        <h2 className={winterHeadingClass}>Start here: Digital Ascent</h2>
                        <BookBlock book={ascent} />
                    </section>
                ) : null}

                {series.length ? (
                    <section className={winterRuleClass}>
                        <h2 className={winterHeadingClass}>Also from the series</h2>
                        <div className="space-y-10">
                            {series.map((book) => <BookBlock key={book.title} book={book} />)}
                        </div>
                    </section>
                ) : null}

                {page.reviewLink ? (
                    <section className={winterRuleClass}>
                        <h2 className={winterHeadingClass}>Leave an Honest Review</h2>
                        <p className="mt-4">{REVIEW_COPY}</p>
                        <p className="mt-4">
                            <a className={winterButtonClass} href={page.reviewLink.url} target="_blank" rel="noopener noreferrer">{page.reviewLink.text}</a>
                        </p>
                    </section>
                ) : null}

                {links.length ? (
                    <section className={winterRuleClass}>
                        <h2 className={winterHeadingClass}>Keep reading</h2>
                        <ul className="mt-4 list-disc space-y-1.5 pl-5">
                            {links.map((link) => (
                                <li key={link.url}>
                                    <Link href={link.url} className={winterTextLinkClass}>{link.text || link.url}</Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
            </article>
        </PageShell>
    );
}
