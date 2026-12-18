import type { Metadata } from "next";
import { JsonLd } from "@/components/pseo/JsonLd";
import { CaseBar, CaseFooter, SeriesShelf } from "@/components/investigations/Case01Chrome";
import { Case01Frame } from "@/components/investigations/Case01Frame";
import { AUTHOR_NAME } from "@/lib/books";
import {
    CASE01_ASSET,
    CASE01_BLOG_ALT,
    CASE01_BLOG_DESCRIPTION,
    CASE01_BLOG_PATH,
    CASE01_BLOG_TITLE,
    CASE01_PATH,
    CASE01_PUBLISHED,
} from "@/lib/investigations/case01";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const header = `${CASE01_ASSET}/img/blog_header_case01_1600x900.png`;

export const metadata: Metadata = {
    title: CASE01_BLOG_TITLE,
    description: CASE01_BLOG_DESCRIPTION,
    authors: [{ name: AUTHOR_NAME }],
    alternates: {
        canonical: CASE01_BLOG_PATH,
        types: { "application/rss+xml": "/blog/rss.xml" },
    },
    robots: { index: true, follow: true },
    openGraph: {
        title: CASE01_BLOG_TITLE,
        description: CASE01_BLOG_DESCRIPTION,
        url: CASE01_BLOG_PATH,
        siteName: AUTHOR_NAME,
        type: "article",
        publishedTime: CASE01_PUBLISHED,
        authors: [AUTHOR_NAME],
        images: [{ url: header, width: 1600, height: 900, alt: CASE01_BLOG_ALT }],
    },
    twitter: {
        card: "summary_large_image",
        title: CASE01_BLOG_TITLE,
        description: CASE01_BLOG_DESCRIPTION,
        images: [header],
    },
};

export default function Case01BlogPage() {
    const base = siteUrl();
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: CASE01_BLOG_TITLE,
        description: CASE01_BLOG_DESCRIPTION,
        datePublished: CASE01_PUBLISHED,
        dateModified: CASE01_PUBLISHED,
        image: `${base}${header}`,
        author: { "@type": "Person", name: AUTHOR_NAME },
        publisher: { "@type": "Organization", name: AUTHOR_NAME, url: `${base}/` },
        mainEntityOfPage: `${base}${CASE01_BLOG_PATH}`,
    };

    return (
        <Case01Frame>
            <JsonLd data={jsonLd} />
            <CaseBar current="blog" />
            <div className="wrap blog-hero">
                <img src={header} width={1600} height={900} alt={CASE01_BLOG_ALT} />
            </div>
            <article className="post">
                <p className="kicker">AJ Ghost Investigations<span className="sep">/</span>Blog<span className="sep">/</span><span style={{ display: "inline-block" }}>Case File 01</span></p>
                <h1>Case 01: <em>Seventy-Two Hours</em>, an AJ Ghost Investigation</h1>
                <p className="first"><span className="dropcap">I</span>t starts with a knock. Three sharp raps on the glass of a parked car. What follows is a folded yellow notice, a deadline of seventy-two hours, and a man in a gray suit across the parking lot who has been watching for an hour.</p>
                <p>Those details come from Chapter 1 of HUNTED, The Ryan Kane Series Prequel. We turned them into Case 01, the first AJ Ghost investigation you can play right on this site.</p>
                <div className="cta-row"><a className="btn" href={CASE01_PATH}>Play Case 01 <span className="arrow">→</span></a></div>
                <h2 data-no="01 / How it works">How to play</h2>
                <p>You play as a guest investigator. There is no login, and your progress stays in your own browser.</p>
                <ol className="steps">
                    <li><strong>Explore the scene.</strong> The quest scene is drawn as a dark, rainy-night view from inside a car, with a yellow notice on the glass and a figure standing by a sedan across the lot. Tap the glass, the notice, the car and the figure to collect clues. If you would rather not use the scene, every clue is also a normal button.</li>
                    <li><strong>Collect four clues.</strong> The Knock, The Notice, The Car and The Watcher. Each one fills an evidence tag on the progress trail, from 0/4 to 4/4.</li>
                    <li><strong>Look for the side clue.</strong> An old laptop, hidden in a closet. It is optional and not part of Chapter 1. It points ahead to Digital Ascent.</li>
                    <li><strong>Pass the trivia gate.</strong> The questions only ask about what the clues told you, such as how many hours the notice gives to move the vehicle.</li>
                    <li><strong>Close the Chapter 1 investigation.</strong> Put the four clues in the order they happen.</li>
                </ol>
                <p>Chapter 2, &ldquo;The Encounter&rdquo;, stays locked for now. The plate reads <span className="locked-inline">CHAPTER 2 · THE ENCOUNTER · LOCKED</span>.</p>
                <div className="reel">
                    <img src={`${CASE01_ASSET}/img/quest_case01_loop_600.gif`} width={600} height={338} alt="Animated loop: rain on a windshield, ripples from three knocks, a yellow notice, and a silhouette by a sedan." />
                    <div><p className="cap">Case 01 · Scene loop</p><p>Three knocks ripple across the glass. Across the lot, someone is watching.</p></div>
                </div>
                <h2 data-no="02 / The evidence">The four clues</h2>
                <ul className="clue-list">
                    <li><b>The Knock.</b> Three sharp raps. Knuckles on glass.</li>
                    <li><b>The Notice.</b> A folded yellow paper. A notice of violation: seventy-two hours to move the vehicle.</li>
                    <li><b>The Car.</b> A 2007 Honda Civic. A sleeping bag and empty water bottles in the back.</li>
                    <li><b>The Watcher.</b> Across the parking lot, a man in a gray suit leans against a black sedan.</li>
                </ul>
                <div className="cta-row"><a className="btn" href={CASE01_PATH}>Play Case 01 <span className="arrow">→</span></a></div>
                <h2 data-no="03 / The series">Where the trail leads</h2>
                <p>Digital Ascent, the third Ryan Kane book, is out now on Amazon.</p>
            </article>
            <section className="block" id="series" style={{ paddingTop: 10 }}>
                <div className="wrap">
                    <SeriesShelf />
                </div>
            </section>
            <CaseFooter />
        </Case01Frame>
    );
}
