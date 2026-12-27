import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    CHRISTMAS_ARC_HERO_ALT,
    CHRISTMAS_ARC_OG_ALT,
    CHRISTMAS_ARC_OG_IMAGE,
    DIGITAL_ASCENT_ARC_CTA,
    HUNTED_FREE_COPY_LINE,
    christmasArcButtonClass,
    christmasButtonClass,
    christmasCoverClass,
    christmasDisplay,
    christmasHeadingClass,
    christmasLabel,
    christmasReading,
    christmasReviewButtonClass,
    christmasRuleClass,
    christmasTextLinkClass,
} from "@/components/pseo/christmas-arc";
import { AUTHOR_NAME, DIGITAL_ASCENT_ARC_URL, SERIES_NAME } from "@/lib/books";
import { getContent } from "@/lib/content/load";
import { livePathSet } from "@/lib/content/paths";
import { isLive } from "@/lib/content/text";
import { getNow, siteUrl } from "@/lib/site";
import type { LandingPage, OwnBook } from "@/lib/content/types";

export const dynamic = "force-static";

const ROUTE = "/thriller-picks/digital-ascent-christmas-arc/";
const REVIEW_COPY = "Already read FRACTURED GROUND? An honest review on Amazon, even one line, helps other readers decide if it is for them.";
const BOOK_HEADINGS: Record<string, string> = {
    "Digital Ascent": "Digital Ascent: free ARC on BookSprout, out now on Amazon",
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
    const image = [{ url: CHRISTMAS_ARC_OG_IMAGE, width: 1200, height: 630, alt: CHRISTMAS_ARC_OG_ALT }];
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
    const isDigitalAscent = book.title === "Digital Ascent";
    return (
        <div className="mt-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={book.cover}
                alt={book.alt}
                width={600}
                height={900}
                className={christmasCoverClass}
            />
            <p className="mt-4 text-[17px] leading-[1.7] text-[#efe6d6] sm:text-[19px]">
                <strong className="font-bold text-[#f8f1e3]">{book.title}</strong>
                {book.kicker ? <span> ({book.kicker})</span> : null}
                {book.hook ? (
                    <>
                        <br />
                        <em className="text-[#f3d38f]">{book.hook}</em>
                    </>
                ) : null}
                {book.blurb ? (
                    <>
                        <br />
                        {book.blurb}
                    </>
                ) : null}
            </p>
            {isDigitalAscent ? (
                <>
                    <p className="mt-4">
                        <a className={christmasArcButtonClass} href={DIGITAL_ASCENT_ARC_URL} target="_blank" rel="noopener noreferrer">{DIGITAL_ASCENT_ARC_CTA}</a>
                    </p>
                    <p className="mt-4">
                        <a className={christmasButtonClass} href={book.url} target="_blank" rel="noopener noreferrer">{book.cta}</a>
                    </p>
                    <p className="mt-4">
                        Read the free advance reader copy? When you finish, please{" "}
                        <a className={christmasTextLinkClass} href={DIGITAL_ASCENT_ARC_URL} target="_blank" rel="noopener noreferrer">Leave an Honest Review</a>
                        {" "}on BookSprout. Good, bad or mixed, an honest review helps other readers decide if the book is for them. Reviews are optional, and nothing is offered in return. If you received a free review copy, please say so in your review.
                    </p>
                </>
            ) : (
                <p className="mt-4">
                    <a className={christmasButtonClass} href={book.url} target="_blank" rel="noopener noreferrer">{book.cta}</a>
                </p>
            )}
            {book.title === "HUNTED" ? <p className="mt-4">{HUNTED_FREE_COPY_LINE}</p> : null}
        </div>
    );
}

export default function DigitalAscentChristmasArcPage() {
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
        <PageShell currentPath={page.route} tone="hearth">
            <JsonLd data={jsonLd} />
            {page.headerArt ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={page.headerArt}
                    alt={CHRISTMAS_ARC_HERO_ALT}
                    width={1200}
                    height={500}
                    className="block h-auto w-full border-b-[3px] border-[#8e1b24]"
                />
            ) : null}
            <article className={`${christmasReading.className} mx-auto w-full max-w-[760px] px-6 pb-8 text-[17px] leading-[1.7] text-[#efe6d6] sm:text-[19px]`}>
                <div className="pt-6">
                    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "A Christmas ARC Invitation" }]} />
                </div>
                <p className={`${christmasLabel.className} text-[13px] uppercase tracking-[4px] text-[#e3b25a]`}>{page.localAngle.label}</p>
                <h1 className={`${christmasDisplay.className} mb-[18px] mt-6 text-[40px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#f8f1e3] sm:text-[54px]`}>{page.h1}</h1>
                <div className="space-y-4">
                    {page.intro.split(/\n\n+/).filter(Boolean).map((paragraph) => (
                        <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                    ))}
                </div>

                {page.ownBooks.map((book) => (
                    <section key={book.title} className={christmasRuleClass}>
                        <h2 className={christmasHeadingClass}>{BOOK_HEADINGS[book.title] ?? book.title}</h2>
                        <BookBlock book={book} />
                    </section>
                ))}

                {page.reviewLink ? (
                    <section className={christmasRuleClass}>
                        <h2 className={christmasHeadingClass}>Leave an Honest Review</h2>
                        <p className="mt-4">{REVIEW_COPY}</p>
                        <p className="mt-4">
                            <a className={christmasReviewButtonClass} href={page.reviewLink.url} target="_blank" rel="noopener noreferrer">{page.reviewLink.text}</a>
                        </p>
                    </section>
                ) : null}

                {links.length ? (
                    <section className={christmasRuleClass}>
                        <h2 className={christmasHeadingClass}>Keep reading</h2>
                        <ul className="mt-4 list-disc space-y-1.5 pl-5">
                            {links.map((link) => (
                                <li key={link.url}>
                                    <Link href={link.url} className={christmasTextLinkClass}>{link.text || link.url}</Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
            </article>
        </PageShell>
    );
}
