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

const ROUTE = "/thriller-picks/every-kindness/";
const HEADER_ALT =
    "Digital Ascent book cover: the cracked stone title above a lone man on a glowing cyan glass bridge, hooded figures, red security cameras and embers, by AJ Ghost";

const SCENES = [
    {
        src: "/dec15-da-launch/da-scene-hoods.jpg",
        alt: "Two hooded figures stand in shadow on either side of a glowing cyan doorway above a glass bridge",
        width: 1200,
        height: 675,
    },
    {
        src: "/dec15-da-launch/da-scene-cameras.jpg",
        alt: "Red-lit security cameras watch through teal haze, with a hooded figure in the background",
        width: 1200,
        height: 675,
    },
    {
        src: "/dec15-da-launch/da-video-still.jpg",
        alt: "A lone man seen from behind on a glowing cyan glass bridge, watched by red-lit security cameras, embers burning on the stairs below",
        width: 1200,
        height: 675,
    },
] as const;

function loadPage(): LandingPage | undefined {
    const now = getNow();
    return getContent().landings.find((page) => page.route === ROUTE && page.pageKind === "promo_derived" && isLive(page, now));
}

export function generateMetadata(): Metadata {
    const page = loadPage();
    if (!page) return { title: "Not found", robots: { index: false, follow: false } };
    const image = page.headerArt || page.ogImage;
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
            images: image ? [{ url: image, width: 1200, height: 900, alt: HEADER_ALT }] : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title: page.title,
            description: page.metaDescription,
            images: image ? [image] : undefined,
        },
    };
}

const buttonClass = "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-400 px-5 py-3 text-center text-sm font-semibold text-navy-950 sm:w-auto";
const quietClass = "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-gold-400/40 px-5 py-3 text-center text-sm font-semibold text-gold-200 sm:w-auto";

export default function EveryKindnessPage() {
    const page = loadPage();
    if (!page) notFound();
    const now = getNow();
    const live = livePathSet(getContent(), now);
    const links = page.linkCards.filter((link) => link.url.startsWith("/") && live.has(link.url));
    const header = page.headerArt || page.ogImage;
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
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Every kindness" }]} />
            <article>
                {header ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={header} alt={HEADER_ALT} width={1200} height={900} className="h-auto w-full rounded-2xl border border-gold-400/25" />
                ) : null}
                <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-gold-400/80">Out now on Amazon</p>
                <h1 className="mt-3 font-serif text-4xl leading-tight text-white sm:text-5xl">{page.h1}</h1>
                <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-white/45">
                    Digital Ascent, Ryan Kane Book Three. Ebook and paperback. {SERIES_NAME}.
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
                <div className="mt-8 space-y-4">
                    {SCENES.map((scene) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            key={scene.src}
                            src={scene.src}
                            alt={scene.alt}
                            width={scene.width}
                            height={scene.height}
                            className="h-auto w-full rounded-2xl border border-gold-400/25"
                        />
                    ))}
                </div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <a className={buttonClass} href={page.cta.url} target="_blank" rel="noopener noreferrer">{page.cta.text}</a>
                    {page.secondaryLinks.map((link) => (
                        <a key={link.url} className={quietClass} href={link.url} target="_blank" rel="noopener noreferrer">{link.text}</a>
                    ))}
                </div>
                <p className="mt-4 text-base leading-7 text-white/75">
                    Want the series card?{" "}
                    <Link href="/digital-ascent/" className="text-gold-300 underline decoration-gold-400/40 underline-offset-4 hover:text-gold-100">
                        More about Digital Ascent
                    </Link>
                </p>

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
                            When you finish Digital Ascent, an honest review on Amazon helps the next reader decide. A mixed note is as useful as praise. Nothing is offered for writing it. You can also stop at the last page and keep the reaction to yourself.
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
