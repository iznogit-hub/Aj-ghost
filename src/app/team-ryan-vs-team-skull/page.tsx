import type { Metadata } from "next";
import Footer from "@/sections/Footer";
import { JsonLd } from "@/components/pseo/JsonLd";
import { TeamVsArena } from "@/components/team-vs/TeamVsArena";
import {
    AUTHOR_NAME,
    DIGITAL_ASCENT_AMAZON_URL,
    DIGITAL_ASCENT_REVIEW_URL,
    FRACTURED_GROUND_KINDLE_URL,
    FRACTURED_GROUND_REVIEW_URL,
    HUNTED_AMAZON_URL,
    HUNTED_REVIEW_URL,
    HUNTED_TITLE,
    LAUNCH_UTM_SOURCE,
    SERIES_NAME,
} from "@/lib/books";
import { siteUrl } from "@/lib/site";
import {
    TEAM_VS_ASSET,
    TEAM_VS_DESCRIPTION,
    TEAM_VS_HERO_ALT,
    TEAM_VS_OG_ALT,
    TEAM_VS_PATH,
    TEAM_VS_TITLE,
} from "@/lib/team-vs/constants";
import { vsDisplay, vsLabel, vsReading } from "./fonts";
import "./team-vs.css";

export const dynamic = "force-static";

const CAMPAIGN = "team_ryan_vs_skull_dec31";

function tracked(url: string): string {
    return `${url}?utm_source=${LAUNCH_UTM_SOURCE}&utm_medium=landing&utm_campaign=${CAMPAIGN}`;
}

const books = {
    hunted: tracked(HUNTED_AMAZON_URL),
    fractured: tracked(FRACTURED_GROUND_KINDLE_URL),
    digital: tracked(DIGITAL_ASCENT_AMAZON_URL),
    huntedReview: HUNTED_REVIEW_URL,
    fracturedReview: FRACTURED_GROUND_REVIEW_URL,
    digitalReview: DIGITAL_ASCENT_REVIEW_URL,
};

export const metadata: Metadata = {
    title: TEAM_VS_TITLE,
    description: TEAM_VS_DESCRIPTION,
    authors: [{ name: AUTHOR_NAME }],
    alternates: { canonical: TEAM_VS_PATH },
    robots: { index: true, follow: true },
    openGraph: {
        title: TEAM_VS_TITLE,
        description: TEAM_VS_DESCRIPTION,
        url: TEAM_VS_PATH,
        siteName: AUTHOR_NAME,
        type: "website",
        images: [{ url: `${TEAM_VS_ASSET}/og.jpg`, width: 1200, height: 630, alt: TEAM_VS_OG_ALT }],
    },
    twitter: {
        card: "summary_large_image",
        title: TEAM_VS_TITLE,
        description: TEAM_VS_DESCRIPTION,
        images: [`${TEAM_VS_ASSET}/og.jpg`],
    },
};

export default function TeamRyanVsTeamSkullPage() {
    const base = siteUrl();
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${base}${TEAM_VS_PATH}#webpage`,
                name: TEAM_VS_TITLE,
                description: TEAM_VS_DESCRIPTION,
                url: `${base}${TEAM_VS_PATH}`,
                isPartOf: { "@type": "WebSite", name: AUTHOR_NAME, url: `${base}/` },
            },
            {
                "@type": "Book",
                name: HUNTED_TITLE,
                author: { "@type": "Person", name: AUTHOR_NAME },
                description: `${SERIES_NAME} Prequel.`,
                url: HUNTED_AMAZON_URL,
            },
        ],
    };

    return (
        <div className={`team-vs ${vsDisplay.variable} ${vsReading.variable} ${vsLabel.variable}`}>
            <header className="team-vs-top">
                <a href="/" className="team-vs-brand">
                    AJ Ghost
                </a>
                <a href="#choose-side" className="team-vs-kicker">
                    Choose your side
                </a>
            </header>
            <JsonLd data={jsonLd} />
            <main>
                <div className="team-vs-hero">
                    <picture>
                        <source media="(max-width: 767px)" srcSet={`${TEAM_VS_ASSET}/vs-hero-mobile.jpg`} />
                        <source type="image/webp" srcSet={`${TEAM_VS_ASSET}/vs-hero.webp`} />
                        <img
                            src={`${TEAM_VS_ASSET}/vs-hero.jpg`}
                            alt={TEAM_VS_HERO_ALT}
                            width={1600}
                            height={900}
                            fetchPriority="high"
                        />
                    </picture>
                </div>
                <TeamVsArena books={books} />
            </main>
            <Footer showBookfunnelGiveaway={false} />
        </div>
    );
}
