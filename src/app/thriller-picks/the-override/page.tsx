import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import { AUTHOR_NAME, SERIES_NAME } from "@/lib/books";
import { getContent } from "@/lib/content/load";
import { livePathSet } from "@/lib/content/paths";
import { isLive } from "@/lib/content/text";
import { getNow, siteUrl } from "@/lib/site";
import type { LandingPage } from "@/lib/content/types";

export const dynamic = "force-static";

const ROUTE = "/thriller-picks/the-override/";

function loadPage(): LandingPage | undefined {
    const now = getNow();
    return getContent().landings.find((page) => page.route === ROUTE && page.pageKind === "promo_derived" && isLive(page, now));
}

export function generateMetadata(): Metadata {
    const page = loadPage();
    if (!page) return { title: "Not found", robots: { index: false, follow: false } };
    const image = page.ogImage
        ? [{ url: page.ogImage, width: 1200, height: 500, alt: "Oxblood Signal header: a dark room, a cyan laptop glow, and a closet ajar." }]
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
            images: page.ogImage ? [page.ogImage] : undefined,
        },
    };
}

const buttonClass = "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-400 px-5 py-3 text-center text-sm font-semibold text-navy-950 sm:w-auto";
const quietClass = "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-gold-400/40 px-5 py-3 text-center text-sm font-semibold text-gold-200 sm:w-auto";

export default function TheOverridePage() {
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
        <PageShell currentPath={page.route} width="narrow">
            <JsonLd data={jsonLd} />
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "The override" }]} />
            <article>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/80">Out now on BookSprout</p>
                <h1 className="mt-3 font-serif text-4xl leading-tight text-white sm:text-5xl">{page.h1}</h1>
                <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
                    Digital Ascent, Ryan Kane Book Three. {SERIES_NAME}.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-3">
                    {page.ownBooks.map((book) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={book.title}
                            src={book.cover}
                            alt={book.alt}
                            className="h-auto w-full rounded-xl border border-gold-400/25"
                        />
                    ))}
                </div>
                <div className="mt-6 space-y-5 text-base leading-8 text-white/80">
                    {page.intro.split(/\n\n+/).filter(Boolean).map((paragraph) => (
                        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <a className={buttonClass} href={page.cta.url} target="_blank" rel="noopener noreferrer">{page.cta.text}</a>
                    {page.secondaryLinks.map((link) => (
                        <a key={link.url} className={quietClass} href={link.url} target="_blank" rel="noopener noreferrer">{link.text}</a>
                    ))}
                </div>

                <div className="mt-12 space-y-10">
                    {page.ownBooks.map((book) => (
                        <section key={book.title} className="border-t border-white/10 pt-8">
                            <h2 className="font-serif text-3xl text-white">{book.title}</h2>
                            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-gold-400/80">{book.kicker}</p>
                            <p className="mt-4 italic text-white/80">{book.hook}</p>
                            <a className={`${buttonClass} mt-5`} href={book.url} target="_blank" rel="noopener noreferrer">{book.cta}</a>
                        </section>
                    ))}
                </div>

                {page.reviewLink ? (
                    <section className="mt-12 border-t border-white/10 pt-8">
                        <h2 className="font-serif text-3xl text-white">Leave an Honest Review</h2>
                        <p className="mt-4 leading-7 text-white/75">
                            Already read FRACTURED GROUND? An honest review on Amazon, even one line, helps other readers decide if it is for them.
                        </p>
                        <p className="mt-5">
                            <a className={quietClass} href={page.reviewLink.url} target="_blank" rel="noopener noreferrer">{page.reviewLink.text}</a>
                        </p>
                    </section>
                ) : null}

                {links.length ? (
                    <section className="mt-12 border-t border-white/10 pt-8">
                        <h2 className="font-serif text-3xl text-white">Keep reading</h2>
                        <ul className="mt-5 space-y-3">
                            {links.map((link) => (
                                <li key={link.url}>
                                    <Link href={link.url} className="text-gold-300 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-100">
                                        {link.text || link.url}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
            </article>
        </PageShell>
    );
}
