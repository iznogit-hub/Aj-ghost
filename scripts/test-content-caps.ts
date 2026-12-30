import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
    DIGITAL_ASCENT_AMAZON_URL,
    DIGITAL_ASCENT_ARC_URL,
    DIGITAL_ASCENT_LAUNCH_BLOG_URL,
    DIGITAL_ASCENT_LAUNCH_LANDING_URL,
    DIGITAL_ASCENT_SWAP_BLOG_URL,
    DIGITAL_ASCENT_SWAP_LANDING_URL,
    DIGITAL_ASCENT_REVIEW_URL,
    FORBIDDEN_ASIN,
    FRACTURED_GROUND_KINDLE_URL,
    FRACTURED_GROUND_REVIEW_URL,
    HUNTED_AMAZON_URL,
    HUNTED_BOOKFUNNEL_URL,
    HUNTED_REVIEW_URL,
    isAllowedAmazonUrl,
    isLaunchTrackedUrl,
    isChristmasArcTrackedUrl,
    isSilentNightsTrackedUrl,
    isTeamVsTrackedUrl,
    isVelvetFractureTrackedUrl,
    isWinterTrackedUrl,
    CHRISTMAS_ARC_UTM_CAMPAIGN,
    SILENT_NIGHTS_UTM_CAMPAIGN,
    TEAM_VS_UTM_CAMPAIGN,
    VELVET_FRACTURE_UTM_CAMPAIGN,
    WINTER_UTM_CAMPAIGN,
} from "@/lib/books";
import { PREVIEW_HELD_STATUS } from "@/lib/content/preview-hold";
import { geoCatalog, pickGeoHint } from "@/lib/content/geo";
import { publicPaths } from "@/lib/content/paths";
import { isLive, wordCount } from "@/lib/content/text";
import { monthlyCapErrors, readContent, validateContent } from "@/lib/content/validate";
import { filterCommentInput } from "@/lib/team-vs/filter";
import { HUNTED_FREE_COPY_CTA } from "@/lib/team-vs/constants";
import { mapBlog, mapLanding } from "./import-month-plan";

const repo = process.cwd();
let failed = 0;

function check(name: string, condition: boolean, detail = "") {
    if (condition) {
        console.log(`PASS ${name}`);
        return;
    }
    failed += 1;
    console.error(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
}

function filler(id: string, count: number): string {
    return Array.from({ length: count }, (_, index) => `${id}w${index}`).join(" ");
}

function writeFixture(dir: string, options: { landings: number; posts: number; month: string }) {
    const content = path.join(dir, "content");
    fs.mkdirSync(path.join(content, "landing"), { recursive: true });
    fs.mkdirSync(path.join(content, "blog"), { recursive: true });
    fs.mkdirSync(path.join(content, "microbooks"), { recursive: true });
    fs.mkdirSync(path.join(content, "locations"), { recursive: true });
    const stateIntro = `Texas ${filler("stateintro", 90)}`;
    fs.writeFileSync(path.join(content, "locations", "states.json"), JSON.stringify({
        texas: {
            name: "Texas",
            code: "TX",
            seoTitle: "Texas fixture shelf for cap tests | AJ Ghost",
            seoDescription: "Texas fixture description used only by the monthly cap test, with enough characters to clear the minimum length.",
            intro: stateIntro,
        },
    }, null, 2));
    fs.writeFileSync(path.join(content, "microbooks", "fixture-story.md"), `---
id: MBFIX
title: Fixture Story
slug: fixture-story
url_path: /free-reads/fixture-story/
pov: fixture
when: fixture night
setting_mood: fixture lot
logline: A fixture story used only to satisfy the microbook reference.
canon_notes: Fixture notes for the cap test and nothing else.
label: Fixture companion story for tests.
publish_date: "2026-01-01"
status: scheduled
example: false
---

${filler("storybody", 420)}
`);
    for (let index = 1; index <= options.landings; index += 1) {
        const nn = String(index).padStart(2, "0");
        const id = `t${nn}`;
        const city = `Metro ${nn}`;
        const landing = {
            id: `LP-${id}`,
            type: "landing_page",
            slug: `fixture-${id}`,
            url_path: `/free-thriller/texas/metro-${nn}/`,
            state: "TX",
            city,
            page_kind: "city",
            search_intent: `${city} readers want a short dark fixture read`,
            target_keyword: `${city} thriller`,
            title: `${city} ${id} night thriller page | AJ Ghost`,
            meta_description: `${city} page ${id} has a free in-page story and then HUNTED free on BookFunnel for local readers tonight.`,
            h1: `${city} ${id} reads after dark`,
            intro: `${city} Texas ${filler(`intro${id}`, 170)}`,
            local_angle: { label: `Night ${id}`, description: `${city} drivers want a short dark read tonight now.` },
            hunted_hook: { manuscript_line: 1, text: "Count. Measure. Document.", source: "fixture" },
            microbook_id: "MBFIX",
            cta: { text: "Get HUNTED Free on BookFunnel", url: HUNTED_BOOKFUNNEL_URL },
            secondary_links: [],
            internal_links: [],
            publish_date: `${options.month}-15`,
            status: "scheduled",
            example: false,
        };
        fs.writeFileSync(path.join(content, "landing", `${landing.slug}.json`), JSON.stringify(landing, null, 2));
    }
    for (let index = 1; index <= options.posts; index += 1) {
        const nn = String(index).padStart(2, "0");
        const id = `b${nn}`;
        const slug = `fixture-note-${id}`;
        const body = `Example ${filler(`post${id}`, 290)}\n\nRead the [story](/free-reads/fixture-story/).\n\n<BookCta />\n`;
        const mdx = `---
id: BL-${id}
type: blog_post
slug: ${slug}
url_path: /blog/${slug}/
title: "Example fixture post ${id} for the cap"
meta_description: "Example ${id} description with enough length for the cap fixture and a note that HUNTED stays on BookFunnel."
target_keyword: "fixture ${id}"
search_intent: "Example intent ${id}"
source_promo: "fixture-${id}"
category: "Field notes"
tags:
  - Example
  - Fixture
hook: "Example hook ${id} for the monthly cap fixture post."
publish_date: "${options.month}-02"
status: scheduled
example: true
cta:
  text: Get HUNTED Free on BookFunnel
  url: ${HUNTED_BOOKFUNNEL_URL}
social:
  xThread:
    - "Example thread ${id} first post for the cap fixture."
    - "Example thread ${id} second post for the cap fixture."
    - "Example thread ${id} third post for the cap fixture."
  carousel:
    - "Example slide ${id} one"
    - "Example slide ${id} two"
    - "Example slide ${id} three"
  shortFormHook: "Example short hook ${id} for the cap fixture."
---

${body}`;
        fs.writeFileSync(path.join(content, "blog", `${slug}.mdx`), mdx);
    }
}

function assertOnlyCap(dir: string, kind: string) {
    const errors = validateContent(readContent(dir));
    const cap = errors.filter((error) => error.startsWith("Monthly cap exceeded"));
    check(`${kind} cap error present`, cap.length > 0, errors.join(" | "));
    check(`${kind} failure is only the cap`, errors.length === cap.length, errors.filter((error) => !error.startsWith("Monthly cap exceeded")).join(" | "));
}

const real = readContent(repo);
const realErrors = validateContent(real);
check("seed content passes", realErrors.length === 0, realErrors.join(" | "));

const early = publicPaths(real, new Date("2026-11-11T12:00:00Z")).map((item) => item.path);
check("Nov 11 excludes Sheridan before its publish time", !early.includes("/free-thriller/wyoming/sheridan/"));
check("Nov 11 excludes drafted Houston", !early.includes("/free-thriller/texas/houston/"));
check("Nov 11 excludes drafted Dallas", !early.includes("/free-thriller/texas/dallas/"));
check("Nov 11 excludes drafted Austin", !early.includes("/free-thriller/texas/austin/"));
check("Nov 11 includes free read", early.includes("/free-reads/streetlight-math/"));
check("Nov 11 excludes the drafted sample post", !early.includes("/blog/example-houston-night-shift/"));
check("Nov 11 excludes the ARC post before its publish time", !early.includes("/blog/digital-ascent-arc-booksprout/"));

const live = publicPaths(real, new Date("2026-11-18T18:00:00Z")).map((item) => item.path);
check("Nov 18 includes Sheridan and hides the Texas city pages", live.includes("/free-thriller/wyoming/sheridan/") && !["houston", "dallas", "austin"].some((city) => live.includes(`/free-thriller/texas/${city}/`)));
check("Nov 18 includes the Wyoming shelf and not a Texas shelf", live.includes("/free-thriller/wyoming/") && !live.includes("/free-thriller/texas/"));
check("Nov 18 includes the ARC post and hides the sample posts", live.includes("/blog/digital-ascent-arc-booksprout/") && [
    "/blog/example-houston-night-shift/",
    "/blog/example-dallas-parked-car/",
    "/blog/example-austin-weekly-letter/",
].every((route) => !live.includes(route)));
const nov20 = publicPaths(real, new Date("2026-11-20T12:00:00Z")).map((item) => item.path);
check("Nov 20 includes Fort Worth, Dallas, their stories, and both essays", [
    "/free-thriller/texas/fort-worth/",
    "/free-thriller/texas/dallas/",
    "/free-thriller/texas/",
    "/free-reads/vacancy/",
    "/free-reads/the-log/",
    "/blog/two-psychological-thrillers-people-closest-to-you/",
    "/blog/two-thrillers-about-cold-cases/",
].every((route) => nov20.includes(route)));
check("Nov 20 still hides drafted Houston", !nov20.includes("/free-thriller/texas/houston/"));
const nov21 = publicPaths(real, new Date("2026-11-21T00:00:00Z")).map((item) => item.path);
check("Nov 21 includes San Antonio, the fellow-authors essay, Last Run, and the Texas hub", [
    "/free-thriller/texas/san-antonio/",
    "/blog/five-thrillers-from-fellow-authors/",
    "/free-reads/last-run/",
    "/free-thriller/texas/",
].every((route) => nov21.includes(route)));
check("sitemap paths are only known routes", live.every((route) => route === "/" || route === "/digital-ascent/" || route === "/team-ryan-vs-team-skull/" || route.startsWith("/free-") || route.startsWith("/blog") || route.startsWith("/investigations/") || route === "/contact/"));

check("draft_planned stays offline", !isLive({ publishDate: "2020-01-01", publishAt: "2020-01-01T00:00:00Z", status: "draft_planned" }, new Date("2026-11-18T00:00:00Z")));
check("scheduled past date is live", isLive({ publishDate: "2026-11-10", publishAt: "2026-11-10T15:00:00Z", status: "scheduled" }, new Date("2026-11-18T00:00:00Z")));

check("50 dates pass", monthlyCapErrors(Array.from({ length: 50 }, () => "2026-11-01"), "landing pages").length === 0);
check("51 dates fail", monthlyCapErrors(Array.from({ length: 51 }, () => "2026-11-01"), "blog posts").some((error) => error.includes("2026-11") && error.includes("51")));

const overPosts = fs.mkdtempSync(path.join(os.tmpdir(), "pseo-posts-"));
writeFixture(overPosts, { landings: 0, posts: 51, month: "2026-11" });
assertOnlyCap(overPosts, "51 blog posts");

const overLandings = fs.mkdtempSync(path.join(os.tmpdir(), "pseo-landings-"));
writeFixture(overLandings, { landings: 51, posts: 0, month: "2026-11" });
assertOnlyCap(overLandings, "51 landing pages");

const under = fs.mkdtempSync(path.join(os.tmpdir(), "pseo-ok-"));
writeFixture(under, { landings: 50, posts: 50, month: "2026-12" });
const underErrors = validateContent(readContent(under));
check("50/50 in one month passes", underErrors.length === 0, underErrors.slice(0, 8).join(" | "));

const plan = JSON.parse(fs.readFileSync(path.join(repo, "plans", "month-1.json"), "utf8")) as {
    landing_pages: Record<string, unknown>[];
    blogs: Record<string, unknown>[];
    microbooks: { slug: string; url_path: string }[];
};
const mapped = plan.landing_pages.map((item) => mapLanding(item));
check("plan has 50 landings", mapped.length === 50);
check("plan has 50 blogs", plan.blogs.length === 50);
check("plan has 5 microbooks", plan.microbooks.length === 5);
check("plan landing cap passes", monthlyCapErrors(mapped.map((item) => String(item.publish_date)), "landing pages").length === 0);
check("plan blog cap passes", monthlyCapErrors(plan.blogs.map((item) => String(item.publish_date)), "blog posts").length === 0);
const houston = mapped.find((item) => item.slug === "free-thriller-houston-tx");
check("Houston url_path kept", houston?.url_path === "/free-thriller/texas/houston/");
check("Houston gains intro key", houston != null && "intro" in houston);
check("microbook canonical paths", plan.microbooks.every((book) => book.url_path === `/free-reads/${book.slug}/`));
const mappedBlog = mapBlog(plan.blogs[0]);
check("blog keeps slug", mappedBlog.slug === plan.blogs[0].slug);
check("blog gains category from intent", typeof mappedBlog.category === "string" && mappedBlog.category.length > 0);

const catalog = geoCatalog(real, new Date("2026-11-18T18:00:00Z"));
const sheridanHint = pickGeoHint({ country: "US", region: "WY", city: "Sheridan", latitude: 44.8, longitude: -106.96 }, catalog.places, catalog.states);
check("Sheridan header matches Sheridan", sheridanHint?.href === "/free-thriller/wyoming/sheridan/");
const sanAntonio = pickGeoHint({ country: "US", region: "TX", city: null, latitude: 29.4241, longitude: -98.4936 }, catalog.places, catalog.states);
check("San Antonio is too far from Sheridan for a city hint", sanAntonio == null);
const chicago = pickGeoHint({ country: "US", region: "IL", city: "Chicago", latitude: 41.8781, longitude: -87.6298 }, catalog.places, catalog.states);
check("Chicago gets no city page", chicago == null);
const stateOnly = pickGeoHint({ country: "US", region: "WY", city: "Cheyenne", latitude: null, longitude: null }, catalog.places, catalog.states);
check("Wyoming region without a city match suggests the state hub", stateOnly?.href === "/free-thriller/wyoming/");

const books = fs.readFileSync(path.join(repo, "src", "lib", "books.ts"), "utf8");
check("BookFunnel constant", books.includes(HUNTED_BOOKFUNNEL_URL));
check("Fractured Ground constant", books.includes(FRACTURED_GROUND_KINDLE_URL));
check("Digital Ascent constant", books.includes(DIGITAL_ASCENT_ARC_URL));
check("books.ts does not recommend the retired ASIN as a link", !books.includes(`amazon.com/dp/${FORBIDDEN_ASIN}`));

const tainted = fs.mkdtempSync(path.join(os.tmpdir(), "pseo-asin-"));
fs.cpSync(path.join(repo, "content"), path.join(tainted, "content"), { recursive: true });
const taintedFile = path.join(tainted, "content", "landing", "free-thriller-houston-tx.json");
const taintedJson = JSON.parse(fs.readFileSync(taintedFile, "utf8"));
taintedJson.note = FORBIDDEN_ASIN;
fs.writeFileSync(taintedFile, JSON.stringify(taintedJson));
check("forbidden ASIN fails validation", validateContent(readContent(tainted)).some((error) => error.includes(FORBIDDEN_ASIN)));

check("HUNTED review link allowed", isAllowedAmazonUrl(HUNTED_REVIEW_URL));
check("FRACTURED GROUND review link allowed", isAllowedAmazonUrl(FRACTURED_GROUND_REVIEW_URL));
check("retired ASIN review link blocked", !isAllowedAmazonUrl(`https://www.amazon.com/review/create-review?asin=${FORBIDDEN_ASIN}`));
check("tracked review link blocked", !isAllowedAmazonUrl(`${FRACTURED_GROUND_REVIEW_URL}&utm_source=site`));

const oxblood = real.posts.find((post) => post.slug === "digital-ascent-oxblood-signal");
check("oxblood post is published", oxblood?.status === "published" && oxblood.publishDate === "2026-12-11" && oxblood.publishAt === "2026-12-11T16:00:00Z");
check("oxblood is live at its publish instant", isLive(oxblood!, new Date("2026-12-11T16:00:00Z")));
check("oxblood is not live before its publish instant", !isLive(oxblood!, new Date("2026-12-11T15:59:59Z")));
const publishedPaths = publicPaths(real, new Date("2026-12-11T16:30:00Z")).map((item) => item.path);
check("sitemap includes the oxblood essay", publishedPaths.includes("/blog/digital-ascent-oxblood-signal/"));
check("sitemap includes the series landing", publishedPaths.includes("/digital-ascent/"));
const savedEnv = process.env.VERCEL_ENV;
const savedFlag = process.env.PSEO_PREVIEW_HELD;
try {
    const held = { publishDate: "2020-01-01", publishAt: "2020-01-01T00:00:00Z", status: PREVIEW_HELD_STATUS };
    process.env.VERCEL_ENV = "production";
    delete process.env.PSEO_PREVIEW_HELD;
    check("preview_held stays offline in production", !isLive(held, new Date("2100-01-01T00:00:00Z")));
    process.env.PSEO_PREVIEW_HELD = "1";
    check("preview flag cannot override production", !isLive(held, new Date("2026-12-11T16:00:00Z")));
    process.env.VERCEL_ENV = "preview";
    delete process.env.PSEO_PREVIEW_HELD;
    check("preview_held is visible on a preview build", isLive(held, new Date("2026-12-01T00:00:00Z")));
} finally {
    if (savedEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = savedEnv;
    if (savedFlag === undefined) delete process.env.PSEO_PREVIEW_HELD;
    else process.env.PSEO_PREVIEW_HELD = savedFlag;
}

const pageSrc = fs.readFileSync(path.join(repo, "src/app/digital-ascent/page.tsx"), "utf8");
const postSrc = fs.readFileSync(path.join(repo, "content/blog/digital-ascent-oxblood-signal.mdx"), "utf8");
for (const [label, text] of [["landing", pageSrc], ["essay", postSrc]] as const) {
    for (const needle of [
        FORBIDDEN_ASIN,
        "Book Two",
        "Book One",
        "Book 1",
        "coming soon",
        "Coming soon",
        "Dec 15",
        "December 15",
        "I'M IN",
        "I'm in",
        "{$",
        "[TEST]",
        "Grok",
        "Nazarick",
        "Netherfiend",
        "Swytch",
        "utm_",
        "art/header.jpg",
        "\u2014",
        "\u2013",
    ]) {
        check(`${label} omits ${JSON.stringify(needle)}`, !text.includes(needle));
    }
    check(`${label} keeps the three HUNTED lines`, [
        "The envelope sat on the passenger seat. Accusing me. Taunting me.",
        "Why didn't I remember getting it?",
        "And I didn't remember any of it.",
    ].every((line) => text.includes(line)));
}
check("essay links the untracked BookSprout ARC", postSrc.includes(DIGITAL_ASCENT_ARC_URL) && !postSrc.includes(`${DIGITAL_ASCENT_ARC_URL}?`));
check("essay links HUNTED on BookFunnel", postSrc.includes(HUNTED_BOOKFUNNEL_URL));
check("essay links FRACTURED GROUND on Kindle", postSrc.includes(FRACTURED_GROUND_KINDLE_URL));
check("landing uses the book constants", ["DIGITAL_ASCENT_AMAZON_URL", "DIGITAL_ASCENT_LAUNCH_LANDING_URL", "DIGITAL_ASCENT_REVIEW_URL", "HUNTED_BOOKFUNNEL_URL", "FRACTURED_GROUND_KINDLE_URL", "HUNTED_REVIEW_URL", "FRACTURED_GROUND_REVIEW_URL"].every((name) => pageSrc.includes(name)));
check("series page says out now on Amazon", /out now on Amazon in ebook and paperback/i.test(pageSrc));
check("series page no longer says out now on BookSprout", !/out now on BookSprout/i.test(pageSrc));
check("series page keeps the HUNTED BookFunnel constant", pageSrc.includes("HUNTED_BOOKFUNNEL_URL"));

const overrideLanding = real.landings.find((page) => page.id === "LP-P08");
const overridePost = real.posts.find((post) => post.id === "BL-P08");
check("override landing is LP-P08", overrideLanding?.pageKind === "promo_derived" && overrideLanding.route === "/thriller-picks/the-override/" && overrideLanding.status === "published");
check("override essay is BL-P08", overridePost?.slug === "seven-hours-and-the-override" && overridePost.status === "published");
check("both use 2026-12-14 midnight", overrideLanding?.publishDate === "2026-12-14" && overrideLanding.publishAt === "2026-12-14T00:00:00Z" && overridePost?.publishDate === "2026-12-14" && overridePost.publishAt === "2026-12-14T00:00:00Z");
check("both are live at midnight", !!overrideLanding && !!overridePost && isLive(overrideLanding, new Date("2026-12-14T00:00:00Z")) && isLive(overridePost, new Date("2026-12-14T00:00:00Z")));
check("both stay offline a second earlier", !!overrideLanding && !!overridePost && !isLive(overrideLanding, new Date("2026-12-13T23:59:59Z")) && !isLive(overridePost, new Date("2026-12-13T23:59:59Z")));
check("landing intro stays short", !!overrideLanding && wordCount(overrideLanding.intro) >= 150 && wordCount(overrideLanding.intro) <= 250);
check("essay stays short", !!overridePost && overridePost.wordCount >= 350 && overridePost.wordCount <= 500);
check("HUNTED CTA matches the site", overrideLanding?.cta.text === "Get HUNTED free on BookFunnel" && overrideLanding.cta.url === HUNTED_BOOKFUNNEL_URL && overridePost?.cta.url === HUNTED_BOOKFUNNEL_URL);
check("HUNTED card uses the prequel cover and BookFunnel", !!overrideLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/haunted-cover.jpg" && book.url === HUNTED_BOOKFUNNEL_URL && /prequel/i.test(`${book.kicker} ${book.alt}`)));
check("Digital Ascent ARC link is untracked", !!overrideLanding?.ownBooks.some((book) => book.url === DIGITAL_ASCENT_ARC_URL));
check("FRACTURED GROUND review link is untracked", overrideLanding?.reviewLink?.url === FRACTURED_GROUND_REVIEW_URL);
check("promo page has no partner picks", overrideLanding?.picks.length === 0);
const dec14 = publicPaths(real, new Date("2026-12-14T00:05:00Z")).map((item) => item.path);
check("sitemap includes the override landing and essay", dec14.includes("/thriller-picks/the-override/") && dec14.includes("/blog/seven-hours-and-the-override/"));
check("Dec 13 sitemap omits the override pages", !publicPaths(real, new Date("2026-12-13T23:00:00Z")).some((item) => item.path === "/thriller-picks/the-override/" || item.path === "/blog/seven-hours-and-the-override/"));
check("promo landing does not invent a state directory", !dec14.includes("/free-thriller//"));
check("header art is hosted", fs.existsSync(path.join(repo, "public/dec14/header.jpg")));
const dec14Files = [
    path.join(repo, "content/landing/the-override-ryan-kane.json"),
    path.join(repo, "content/blog/seven-hours-and-the-override.mdx"),
    path.join(repo, "src/app/thriller-picks/the-override/page.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const dec14Text = dec14Files.join("\n");
for (const needle of [
    "Liz Sinclair",
    "Night She Left",
    "Paige Brooks",
    "Nominated",
    "Jane McCray",
    "The Session",
    "B0HJS668XN",
    "B0H9V75G1M",
    "Book Two",
    "Book 1",
    "Book One",
    "coming soon",
    "Coming soon",
    "I'M IN",
    "I'm in",
    "FREE COPY",
    "Want your free copy",
    "Grok",
    "Nazarick",
    "Netherfiend",
    "Swytch",
    "MailerLite",
    "Book Clicker",
    "\u2014",
    "\u2013",
]) {
    check(`dec14 copy omits ${JSON.stringify(needle)}`, !dec14Text.includes(needle));
}
check("dec14 copy keeps the BookFunnel download", dec14Text.includes(HUNTED_BOOKFUNNEL_URL));

check("Digital Ascent Amazon product is allowed", isAllowedAmazonUrl(DIGITAL_ASCENT_AMAZON_URL));
check("Digital Ascent review link allowed", isAllowedAmazonUrl(DIGITAL_ASCENT_REVIEW_URL));
check("launch landing URL is tracked", isLaunchTrackedUrl(DIGITAL_ASCENT_LAUNCH_LANDING_URL, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("launch blog URL is tracked", isLaunchTrackedUrl(DIGITAL_ASCENT_LAUNCH_BLOG_URL, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("untracked HUNTED Amazon stays off the general allowlist", !isAllowedAmazonUrl(HUNTED_AMAZON_URL));
check("blog medium is not a landing CTA", !isLaunchTrackedUrl(DIGITAL_ASCENT_LAUNCH_BLOG_URL, DIGITAL_ASCENT_AMAZON_URL, "landing"));

const hunterLanding = real.landings.find((page) => page.id === "LP-P10");
const hunterPost = real.posts.find((post) => post.id === "BL-P10");
check("hunter landing is LP-P10", hunterLanding?.pageKind === "promo_derived" && hunterLanding.route === "/thriller-picks/the-hunter/" && hunterLanding.status === "published");
check("hunter essay is BL-P10", hunterPost?.slug === "ryan-becomes-the-hunter" && hunterPost.status === "published");
check("launch pages use Dec 15 midnight", hunterLanding?.publishDate === "2026-12-15" && hunterLanding.publishAt === "2026-12-15T00:00:00Z" && hunterPost?.publishDate === "2026-12-15" && hunterPost.publishAt === "2026-12-15T00:00:00Z");
check("launch pages are live at midnight", !!hunterLanding && !!hunterPost && isLive(hunterLanding, new Date("2026-12-15T00:00:00Z")) && isLive(hunterPost, new Date("2026-12-15T00:00:00Z")));
check("launch pages stay offline a second earlier", !!hunterLanding && !!hunterPost && !isLive(hunterLanding, new Date("2026-12-14T23:59:59Z")) && !isLive(hunterPost, new Date("2026-12-14T23:59:59Z")));
check("hunter landing intro stays short", !!hunterLanding && wordCount(hunterLanding.intro) >= 150 && wordCount(hunterLanding.intro) <= 250);
check("hunter essay stays short", !!hunterPost && hunterPost.wordCount >= 350 && hunterPost.wordCount <= 500);
check("hunter CTA is tracked Amazon", hunterLanding?.cta.url === DIGITAL_ASCENT_LAUNCH_LANDING_URL && hunterPost?.cta.url === DIGITAL_ASCENT_LAUNCH_BLOG_URL);
check("hunter HUNTED card is the prequel on Amazon", !!hunterLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/haunted-cover.jpg" && book.url.startsWith(HUNTED_AMAZON_URL) && /The Ryan Kane Series Prequel/.test(`${book.kicker} ${book.alt}`)));
check("hunter review link is untracked", hunterLanding?.reviewLink?.url === DIGITAL_ASCENT_REVIEW_URL);
const dec15 = publicPaths(real, new Date("2026-12-15T00:05:00Z")).map((item) => item.path);
check("sitemap includes the hunter landing and essay", dec15.includes("/thriller-picks/the-hunter/") && dec15.includes("/blog/ryan-becomes-the-hunter/"));
check("Dec 14 sitemap omits the hunter pages", !publicPaths(real, new Date("2026-12-14T23:00:00Z")).some((item) => item.path === "/thriller-picks/the-hunter/" || item.path === "/blog/ryan-becomes-the-hunter/"));
const dec15Files = [
    path.join(repo, "content/landing/the-hunter.json"),
    path.join(repo, "content/blog/ryan-becomes-the-hunter.mdx"),
    path.join(repo, "src/app/thriller-picks/the-hunter/page.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const dec15Text = dec15Files.join("\n");
for (const needle of [
    "bookfunnel.com",
    "B0HJS668XN",
    "coming soon",
    "Coming soon",
    "I'M IN",
    "I'm in",
    "FREE COPY",
    "Dana Fischer",
    "FBI",
    "Afghanistan",
    "Nazarick",
    "Netherfiend",
    "Swytch",
    "MailerLite",
    "Grok",
    "Book Clicker",
    "\u2014",
    "\u2013",
]) {
    check(`dec15 launch copy omits ${JSON.stringify(needle)}`, !dec15Text.includes(needle));
}
check("dec15 launch copy keeps the Amazon product", dec15Text.includes("B0HVLDBPVS"));

check("swap landing URL is tracked", isLaunchTrackedUrl(DIGITAL_ASCENT_SWAP_LANDING_URL, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("swap blog URL is tracked", isLaunchTrackedUrl(DIGITAL_ASCENT_SWAP_BLOG_URL, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("swap blog medium is not a landing CTA", !isLaunchTrackedUrl(DIGITAL_ASCENT_SWAP_BLOG_URL, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("unknown campaign is not a launch URL", !isLaunchTrackedUrl(
    "https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=other",
    DIGITAL_ASCENT_AMAZON_URL,
    "landing",
));

const kindnessLanding = real.landings.find((page) => page.id === "LP-P11");
const kindnessPost = real.posts.find((post) => post.id === "BL-P11");
check("kindness landing is LP-P11", kindnessLanding?.pageKind === "promo_derived" && kindnessLanding.route === "/thriller-picks/every-kindness/" && kindnessLanding.status === "published");
check("kindness essay is BL-P11", kindnessPost?.slug === "every-kindness-has-a-price" && kindnessPost.status === "published");
check("kindness pages use Dec 17 midnight", kindnessLanding?.publishDate === "2026-12-17" && kindnessLanding.publishAt === "2026-12-17T00:00:00Z" && kindnessPost?.publishDate === "2026-12-17" && kindnessPost.publishAt === "2026-12-17T00:00:00Z");
check("kindness pages are live at midnight", !!kindnessLanding && !!kindnessPost && isLive(kindnessLanding, new Date("2026-12-17T00:00:00Z")) && isLive(kindnessPost, new Date("2026-12-17T00:00:00Z")));
check("kindness pages stay offline a second earlier", !!kindnessLanding && !!kindnessPost && !isLive(kindnessLanding, new Date("2026-12-16T23:59:59Z")) && !isLive(kindnessPost, new Date("2026-12-16T23:59:59Z")));
check("kindness landing intro stays short", !!kindnessLanding && wordCount(kindnessLanding.intro) >= 150 && wordCount(kindnessLanding.intro) <= 250);
check("kindness essay stays short", !!kindnessPost && kindnessPost.wordCount >= 350 && kindnessPost.wordCount <= 500);
check("kindness CTA is tracked Amazon", kindnessLanding?.cta.url === DIGITAL_ASCENT_SWAP_LANDING_URL && kindnessPost?.cta.url === DIGITAL_ASCENT_SWAP_BLOG_URL);
check("kindness HUNTED card is the prequel on Amazon", !!kindnessLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/haunted-cover.jpg" && book.url.startsWith(HUNTED_AMAZON_URL) && /The Ryan Kane Series Prequel/.test(`${book.kicker} ${book.alt}`)));
check("kindness review link is untracked", kindnessLanding?.reviewLink?.url === DIGITAL_ASCENT_REVIEW_URL);
const dec17 = publicPaths(real, new Date("2026-12-17T00:05:00Z")).map((item) => item.path);
check("sitemap includes the kindness landing and essay", dec17.includes("/thriller-picks/every-kindness/") && dec17.includes("/blog/every-kindness-has-a-price/"));
check("Dec 16 sitemap omits the kindness pages", !publicPaths(real, new Date("2026-12-16T23:00:00Z")).some((item) => item.path === "/thriller-picks/every-kindness/" || item.path === "/blog/every-kindness-has-a-price/"));
const dec17Files = [
    path.join(repo, "content/landing/every-kindness.json"),
    path.join(repo, "content/blog/every-kindness-has-a-price.mdx"),
    path.join(repo, "src/app/thriller-picks/every-kindness/page.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const dec17Text = dec17Files.join("\n");
for (const needle of [
    "bookfunnel.com",
    "booksprout.co",
    "B0HJS668XN",
    "What We Give",
    "The Empty Car Seat",
    "The Last Blackout",
    "Nominated",
    "Quinn Nightingale",
    "Diane Scotland",
    "Christie Winter",
    "Paige Brooks",
    "coming soon",
    "Coming soon",
    "I'M IN",
    "I'm in",
    "FREE COPY",
    "Dana Fischer",
    "FBI",
    "Afghanistan",
    "veteran",
    "Nazarick",
    "Netherfiend",
    "Swytch",
    "MailerLite",
    "Grok",
    "Book Clicker",
    "Book One",
    "Book 1",
    "\u2014",
    "\u2013",
]) {
    check(`dec17 copy omits ${JSON.stringify(needle)}`, !dec17Text.includes(needle));
}
check("dec17 copy keeps the Amazon product", dec17Text.includes("B0HVLDBPVS"));
check("dec17 copy keeps the HUNTED ASIN", dec17Text.includes("B0H9V75G1M"));
check("dec17 copy keeps the swap campaign", dec17Text.includes("utm_campaign=dec14_18_swaps"));

const WINTER_DA_LANDING = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=${WINTER_UTM_CAMPAIGN}`;
const WINTER_DA_BLOG = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=${WINTER_UTM_CAMPAIGN}`;
check("winter campaign is not a dec launch url", !isLaunchTrackedUrl(WINTER_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("winter landing url is tracked for its own pages", isWinterTrackedUrl(WINTER_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("winter blog url is tracked for its own pages", isWinterTrackedUrl(WINTER_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("winter blog medium is not a landing url", !isWinterTrackedUrl(WINTER_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "landing"));

const winterLanding = real.landings.find((page) => page.id === "LP-P12");
const winterPost = real.posts.find((post) => post.id === "BL-P12");
check("winter landing is LP-P12", winterLanding?.pageKind === "promo_derived" && winterLanding.route === "/thriller-picks/winter-night-thrillers/" && winterLanding.status === "published");
check("winter essay is BL-P12", winterPost?.slug === "winter-night-reading-ryan-kane" && winterPost.status === "published");
check("winter pages use Dec 21 midnight", winterLanding?.publishDate === "2026-12-21" && winterLanding.publishAt === "2026-12-21T00:00:00Z" && winterPost?.publishDate === "2026-12-21" && winterPost.publishAt === "2026-12-21T00:00:00Z");
check("winter pages are live at midnight", !!winterLanding && !!winterPost && isLive(winterLanding, new Date("2026-12-21T00:00:00Z")) && isLive(winterPost, new Date("2026-12-21T00:00:00Z")));
check("winter pages stay offline a second earlier", !!winterLanding && !!winterPost && !isLive(winterLanding, new Date("2026-12-20T23:59:59Z")) && !isLive(winterPost, new Date("2026-12-20T23:59:59Z")));
check("winter landing intro stays in range", !!winterLanding && wordCount(winterLanding.intro) >= 100 && wordCount(winterLanding.intro) <= 250);
check("winter essay stays in range", !!winterPost && winterPost.wordCount >= 280 && winterPost.wordCount <= 500);
check("winter CTA is the winter campaign", winterLanding?.cta.url === WINTER_DA_LANDING && winterPost?.cta.url === WINTER_DA_BLOG);
check("winter HUNTED card is the prequel on Amazon", !!winterLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/winter-night/hunted_600.jpg" && book.url.includes("B0H9V75G1M") && /The Ryan Kane Series Prequel/.test(`${book.kicker} ${book.alt}`)));
check("winter review link is the untracked FRACTURED GROUND review", winterLanding?.reviewLink?.url === FRACTURED_GROUND_REVIEW_URL && winterLanding?.reviewLink?.text.includes("Leave an Honest Review"));
const dec21 = publicPaths(real, new Date("2026-12-21T00:05:00Z")).map((item) => item.path);
check("sitemap includes the winter landing and essay", dec21.includes("/thriller-picks/winter-night-thrillers/") && dec21.includes("/blog/winter-night-reading-ryan-kane/"));
check("Dec 20 sitemap omits the winter pages", !publicPaths(real, new Date("2026-12-20T23:00:00Z")).some((item) => item.path === "/thriller-picks/winter-night-thrillers/" || item.path === "/blog/winter-night-reading-ryan-kane/"));
const winterFiles = [
    path.join(repo, "content/landing/winter-night-thrillers.json"),
    path.join(repo, "content/blog/winter-night-reading-ryan-kane.mdx"),
    path.join(repo, "src/app/thriller-picks/winter-night-thrillers/page.tsx"),
    path.join(repo, "src/components/pseo/WinterPost.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const winterText = winterFiles.join("\n");
for (const needle of [
    "bookfunnel.com",
    "booksprout.co",
    "ryan-kane-series-reading-order",
    "Links block",
    "CONTENT PREP ONLY",
    "Draft preview",
    "Not published",
    "FREE COPY",
    "free download",
    "coming soon",
    "Coming soon",
    "Patricia",
    "Neary",
    "B0HS59G6MB",
    "B0HJS668XN",
    "Book One",
    "Book 1",
    "\u2014",
    "\u2013",
]) {
    check(`winter copy omits ${JSON.stringify(needle)}`, !winterText.includes(needle));
}
check("winter copy keeps Digital Ascent out now", winterText.includes("out now"));
check("winter copy keeps the three Amazon ASINs", ["B0HVLDBPVS", "B0H9V75G1M", "B0H9SXX81F"].every((asin) => winterText.includes(asin)));
check("winter copy keeps the other internal links", ["/blog/seven-hours-and-the-override/", "/blog/ryan-becomes-the-hunter/", "/free-reads/"].every((href) => winterText.includes(href)));
check("winter blog keeps the landing link", winterText.includes("/thriller-picks/winter-night-thrillers/"));
check("winter art is the supplied files", ["hero_winter_1200x500.jpg", "og_1200x630.jpg", "digital_ascent_600.jpg", "hunted_600.jpg", "fractured_ground_600.jpg"].every((name) => winterText.includes(name) && fs.existsSync(path.join(repo, "public/winter-night", name))));

const SILENT_DA_LANDING = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}`;
const SILENT_DA_BLOG = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}`;
check("silent nights campaign is not a winter url", !isWinterTrackedUrl(SILENT_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("silent nights landing url is tracked for its own pages", isSilentNightsTrackedUrl(SILENT_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("silent nights blog url is tracked for its own pages", isSilentNightsTrackedUrl(SILENT_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("silent nights blog medium is not a landing url", !isSilentNightsTrackedUrl(SILENT_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "landing"));

const silentLanding = real.landings.find((page) => page.id === "LP-P13");
const silentPost = real.posts.find((post) => post.id === "BL-P13");
check("silent nights landing is LP-P13", silentLanding?.pageKind === "promo_derived" && silentLanding.route === "/thriller-picks/silent-nights-darker-secrets/" && silentLanding.status === "published");
check("silent nights essay is BL-P13", silentPost?.slug === "silent-nights-darker-secrets-ryan-kane" && silentPost.status === "published");
check("silent nights pages use Dec 23 midnight", silentLanding?.publishDate === "2026-12-23" && silentLanding.publishAt === "2026-12-23T00:00:00Z" && silentPost?.publishDate === "2026-12-23" && silentPost.publishAt === "2026-12-23T00:00:00Z");
check("silent nights pages are live at midnight", !!silentLanding && !!silentPost && isLive(silentLanding, new Date("2026-12-23T00:00:00Z")) && isLive(silentPost, new Date("2026-12-23T00:00:00Z")));
check("silent nights landing intro stays in range", !!silentLanding && wordCount(silentLanding.intro) >= 100 && wordCount(silentLanding.intro) <= 250);
check("silent nights essay stays in range", !!silentPost && silentPost.wordCount >= 280 && silentPost.wordCount <= 500);
check("silent nights CTA is the silent nights campaign", silentLanding?.cta.url === SILENT_DA_LANDING && silentPost?.cta.url === SILENT_DA_BLOG);
check("silent nights HUNTED card is the prequel on Amazon", !!silentLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/silent-nights/hunted_600.jpg" && book.url.includes("B0H9V75G1M") && /The Ryan Kane Series Prequel/.test(`${book.kicker} ${book.alt}`)));
check("silent nights review link is the untracked FRACTURED GROUND review", silentLanding?.reviewLink?.url === FRACTURED_GROUND_REVIEW_URL && silentLanding?.reviewLink?.text === "Leave an Honest Review of FRACTURED GROUND");
const dec23 = publicPaths(real, new Date("2026-12-23T00:05:00Z")).map((item) => item.path);
check("sitemap includes the silent nights landing and essay", dec23.includes("/thriller-picks/silent-nights-darker-secrets/") && dec23.includes("/blog/silent-nights-darker-secrets-ryan-kane/"));
check("sitemap still includes the winter pages", dec23.includes("/thriller-picks/winter-night-thrillers/") && dec23.includes("/blog/winter-night-reading-ryan-kane/"));
const silentFiles = [
    path.join(repo, "content/landing/silent-nights-darker-secrets.json"),
    path.join(repo, "content/blog/silent-nights-darker-secrets-ryan-kane.mdx"),
    path.join(repo, "src/app/thriller-picks/silent-nights-darker-secrets/page.tsx"),
    path.join(repo, "src/components/pseo/SilentNightsPost.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const silentText = silentFiles.join("\n");
for (const needle of [
    "bookfunnel.com",
    "booksprout.co",
    "ryan-kane-series-reading-order",
    "Links block",
    "CONTENT PREP ONLY",
    "Draft preview",
    "Not published",
    "coming soon",
    "Coming soon",
    "Patricia",
    "Neary",
    "B0HS59G6MB",
    "B0HJS668XN",
    "Book One",
    "Book 1",
]) {
    check(`silent nights copy omits ${JSON.stringify(needle)}`, !silentText.includes(needle));
}
check("silent nights copy keeps the HUNTED free copy line", silentText.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY."));
check("silent nights copy keeps Digital Ascent out now", silentText.includes("out now"));
check("silent nights copy keeps the three Amazon ASINs", ["B0HVLDBPVS", "B0H9V75G1M", "B0H9SXX81F"].every((asin) => silentText.includes(asin)));
check("silent nights copy keeps the internal links", ["/digital-ascent/", "/blog/digital-ascent-oxblood-signal/", "/blog/seven-hours-and-the-override/", "/blog/ryan-becomes-the-hunter/", "/thriller-picks/winter-night-thrillers/", "/blog/winter-night-reading-ryan-kane/", "/thriller-picks/silent-nights-darker-secrets/"].every((href) => silentText.includes(href)));
check("silent nights art is the supplied files", ["hero_silent_nights_1200x500.jpg", "og_1200x630.jpg", "digital_ascent_600.jpg", "hunted_600.jpg", "fractured_ground_600.jpg"].every((name) => silentText.includes(name) && fs.existsSync(path.join(repo, "public/silent-nights", name))));

const VELVET_DA_LANDING = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}`;
const VELVET_DA_BLOG = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}`;
check("velvet fracture campaign is not a silent nights url", !isSilentNightsTrackedUrl(VELVET_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("velvet fracture landing url is tracked for its own pages", isVelvetFractureTrackedUrl(VELVET_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("velvet fracture blog url is tracked for its own pages", isVelvetFractureTrackedUrl(VELVET_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("velvet fracture blog medium is not a landing url", !isVelvetFractureTrackedUrl(VELVET_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "landing"));

const velvetLanding = real.landings.find((page) => page.id === "LP-P14");
const velvetPost = real.posts.find((post) => post.id === "BL-P14");
check("velvet fracture landing is LP-P14", velvetLanding?.pageKind === "promo_derived" && velvetLanding.route === "/thriller-picks/velvet-fracture-ryan-kane/" && velvetLanding.status === "published");
check("velvet fracture essay is BL-P14", velvetPost?.slug === "velvet-fracture-psychological-thrillers-ryan-kane" && velvetPost.status === "published");
check("velvet fracture pages use Dec 27 midnight", velvetLanding?.publishDate === "2026-12-27" && velvetLanding.publishAt === "2026-12-27T00:00:00Z" && velvetPost?.publishDate === "2026-12-27" && velvetPost.publishAt === "2026-12-27T00:00:00Z");
check("velvet fracture pages are live at midnight", !!velvetLanding && !!velvetPost && isLive(velvetLanding, new Date("2026-12-27T00:00:00Z")) && isLive(velvetPost, new Date("2026-12-27T00:00:00Z")));
check("velvet fracture landing intro stays in range", !!velvetLanding && wordCount(velvetLanding.intro) >= 90 && wordCount(velvetLanding.intro) <= 250);
check("velvet fracture essay stays in range", !!velvetPost && velvetPost.wordCount >= 280 && velvetPost.wordCount <= 500);
check("velvet fracture CTA is the velvet fracture campaign", velvetLanding?.cta.url === VELVET_DA_LANDING && velvetPost?.cta.url === VELVET_DA_BLOG);
check("velvet fracture HUNTED card is the prequel on Amazon", !!velvetLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/velvet-fracture/hunted_600.jpg" && book.url.includes("B0H9V75G1M") && /The Ryan Kane Series Prequel/.test(`${book.kicker} ${book.alt}`)));
check("velvet fracture review link is the untracked FRACTURED GROUND review", velvetLanding?.reviewLink?.url === FRACTURED_GROUND_REVIEW_URL && velvetLanding?.reviewLink?.text === "Leave an Honest Review of FRACTURED GROUND");
const dec27 = publicPaths(real, new Date("2026-12-27T00:05:00Z")).map((item) => item.path);
check("sitemap includes the velvet fracture landing and essay", dec27.includes("/thriller-picks/velvet-fracture-ryan-kane/") && dec27.includes("/blog/velvet-fracture-psychological-thrillers-ryan-kane/"));
check("sitemap still includes the silent nights pages", dec27.includes("/thriller-picks/silent-nights-darker-secrets/") && dec27.includes("/blog/silent-nights-darker-secrets-ryan-kane/"));
const velvetFiles = [
    path.join(repo, "content/landing/velvet-fracture-ryan-kane.json"),
    path.join(repo, "content/blog/velvet-fracture-psychological-thrillers-ryan-kane.mdx"),
    path.join(repo, "src/app/thriller-picks/velvet-fracture-ryan-kane/page.tsx"),
    path.join(repo, "src/components/pseo/VelvetFracturePost.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const velvetText = velvetFiles.join("\n");
for (const needle of [
    "bookfunnel.com",
    "booksprout.co",
    "ryan-kane-series-reading-order",
    "Links block",
    "CONTENT PREP ONLY",
    "Draft preview",
    "Not published",
    "coming soon",
    "Coming soon",
    "Patricia",
    "Neary",
    "B0HS59G6MB",
    "B0HJS668XN",
    "Book One",
    "Book 1",
    "Grok",
    "Nazarick",
    "Netherfiend",
    "Swytch",
]) {
    check(`velvet fracture copy omits ${JSON.stringify(needle)}`, !velvetText.includes(needle));
}
check("velvet fracture copy keeps the HUNTED free copy line", velvetText.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY."));
check("velvet fracture copy keeps Digital Ascent out now", velvetText.includes("out now"));
check("velvet fracture copy keeps the three Amazon ASINs", ["B0HVLDBPVS", "B0H9V75G1M", "B0H9SXX81F"].every((asin) => velvetText.includes(asin)));
check("velvet fracture copy keeps the internal links", ["/digital-ascent/", "/blog/digital-ascent-oxblood-signal/", "/blog/seven-hours-and-the-override/", "/blog/ryan-becomes-the-hunter/", "/thriller-picks/silent-nights-darker-secrets/", "/blog/silent-nights-darker-secrets-ryan-kane/", "/thriller-picks/velvet-fracture-ryan-kane/"].every((href) => velvetText.includes(href)));
check("velvet fracture art is the supplied files", ["hero_velvet_fracture_1200x500.jpg", "og_1200x630.jpg", "digital_ascent_600.jpg", "hunted_600.jpg", "fractured_ground_600.jpg"].every((name) => velvetText.includes(name) && fs.existsSync(path.join(repo, "public/velvet-fracture", name))));
check("velvet fracture fonts stay local", /from ["']next\/font\/local["']/.test(fs.readFileSync(path.join(repo, "src/components/pseo/velvet-fracture.tsx"), "utf8")) && !/from ["']next\/font\/google["']/.test(fs.readFileSync(path.join(repo, "src/components/pseo/velvet-fracture.tsx"), "utf8")));

const CHRISTMAS_DA_LANDING = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}`;
const CHRISTMAS_DA_BLOG = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}`;
check("christmas arc campaign is not a velvet fracture url", !isVelvetFractureTrackedUrl(CHRISTMAS_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("christmas arc landing url is tracked for its own pages", isChristmasArcTrackedUrl(CHRISTMAS_DA_LANDING, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("christmas arc blog url is tracked for its own pages", isChristmasArcTrackedUrl(CHRISTMAS_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("christmas arc blog medium is not a landing url", !isChristmasArcTrackedUrl(CHRISTMAS_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "landing"));

const christmasLanding = real.landings.find((page) => page.id === "LP-P15");
const christmasPost = real.posts.find((post) => post.id === "BL-P15");
check("christmas arc landing is LP-P15", christmasLanding?.pageKind === "promo_derived" && christmasLanding.route === "/thriller-picks/digital-ascent-christmas-arc/" && christmasLanding.status === "published");
check("christmas arc essay is BL-P15", christmasPost?.slug === "christmas-arc-digital-ascent-ryan-kane" && christmasPost.status === "published");
check("christmas arc pages use Dec 27 midnight", christmasLanding?.publishDate === "2026-12-27" && christmasLanding.publishAt === "2026-12-27T00:00:00Z" && christmasPost?.publishDate === "2026-12-27" && christmasPost.publishAt === "2026-12-27T00:00:00Z");
check("christmas arc pages are live at midnight", !!christmasLanding && !!christmasPost && isLive(christmasLanding, new Date("2026-12-27T00:00:00Z")) && isLive(christmasPost, new Date("2026-12-27T00:00:00Z")));
check("christmas arc landing intro stays in range", !!christmasLanding && wordCount(christmasLanding.intro) >= 90 && wordCount(christmasLanding.intro) <= 250);
check("christmas arc essay stays in range", !!christmasPost && christmasPost.wordCount >= 280 && christmasPost.wordCount <= 500);
check("christmas arc CTA is the christmas arc campaign", christmasLanding?.cta.url === CHRISTMAS_DA_LANDING && christmasPost?.cta.url === CHRISTMAS_DA_BLOG);
check("christmas arc HUNTED card is the prequel on Amazon", !!christmasLanding?.ownBooks.some((book) => book.title === "HUNTED" && book.cover === "/christmas-arc/hunted_600.jpg" && book.url.includes("B0H9V75G1M") && /The Ryan Kane Series Prequel/.test(`${book.kicker} ${book.alt}`)));
check("christmas arc review link is the untracked FRACTURED GROUND review", christmasLanding?.reviewLink?.url === FRACTURED_GROUND_REVIEW_URL && christmasLanding?.reviewLink?.text === "Leave an Honest Review of FRACTURED GROUND");
check("christmas arc landing keeps the untracked BookSprout ARC", !!christmasLanding?.secondaryLinks.some((link) => link.url === DIGITAL_ASCENT_ARC_URL));
check("sitemap includes the christmas arc landing and essay", dec27.includes("/thriller-picks/digital-ascent-christmas-arc/") && dec27.includes("/blog/christmas-arc-digital-ascent-ryan-kane/"));
check("sitemap still includes the velvet fracture pages", dec27.includes("/thriller-picks/velvet-fracture-ryan-kane/") && dec27.includes("/blog/velvet-fracture-psychological-thrillers-ryan-kane/"));
const christmasFiles = [
    path.join(repo, "content/landing/digital-ascent-christmas-arc.json"),
    path.join(repo, "content/blog/christmas-arc-digital-ascent-ryan-kane.mdx"),
    path.join(repo, "src/app/thriller-picks/digital-ascent-christmas-arc/page.tsx"),
    path.join(repo, "src/components/pseo/ChristmasArcPost.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const christmasText = christmasFiles.join("\n");
for (const needle of [
    "bookfunnel.com",
    "ryan-kane-series-reading-order",
    "Links block",
    "CONTENT PREP ONLY",
    "Draft preview",
    "Not published",
    "coming soon",
    "Coming soon",
    "Patricia",
    "Neary",
    "B0HS59G6MB",
    "B0HJS668XN",
    "Book One",
    "Book 1",
    "Grok",
    "Nazarick",
    "Netherfiend",
    "Swytch",
    "free download",
    "\u2014",
    "\u2013",
]) {
    check(`christmas arc copy omits ${JSON.stringify(needle)}`, !christmasText.includes(needle));
}
check("christmas arc copy keeps the HUNTED free copy line", christmasText.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY."));
check("christmas arc copy keeps Digital Ascent out now", christmasText.includes("out now"));
check("christmas arc copy keeps the three Amazon ASINs", ["B0HVLDBPVS", "B0H9V75G1M", "B0H9SXX81F"].every((asin) => christmasText.includes(asin)));
check("christmas arc copy keeps the untracked BookSprout ARC", christmasText.includes(DIGITAL_ASCENT_ARC_URL) && !christmasText.includes(`${DIGITAL_ASCENT_ARC_URL}?`));
check("christmas arc copy keeps the ARC review disclosure", christmasText.includes("Reviews are optional, and nothing is offered in return.") && christmasText.includes("If you received a free review copy, please say so in your review.") && christmasText.includes("Leave an Honest Review"));
check("christmas arc copy keeps the internal links", ["/digital-ascent/", "/blog/digital-ascent-oxblood-signal/", "/blog/seven-hours-and-the-override/", "/blog/ryan-becomes-the-hunter/", "/thriller-picks/silent-nights-darker-secrets/", "/blog/silent-nights-darker-secrets-ryan-kane/", "/thriller-picks/digital-ascent-christmas-arc/"].every((href) => christmasText.includes(href)));
check("christmas arc art is the supplied files", ["hero_christmas_arc_1200x500.jpg", "og_1200x630.jpg", "digital_ascent_600.jpg", "hunted_600.jpg", "fractured_ground_600.jpg"].every((name) => christmasText.includes(name) && fs.existsSync(path.join(repo, "public/christmas-arc", name))));
check("christmas arc fonts stay local", /from ["']next\/font\/local["']/.test(fs.readFileSync(path.join(repo, "src/components/pseo/christmas-arc.tsx"), "utf8")) && !/from ["']next\/font\/google["']/.test(fs.readFileSync(path.join(repo, "src/components/pseo/christmas-arc.tsx"), "utf8")));
check("christmas arc pages hide the BookFunnel giveaway", fs.readFileSync(path.join(repo, "src/components/pseo/PageShell.tsx"), "utf8").includes("/thriller-picks/digital-ascent-christmas-arc/") && fs.readFileSync(path.join(repo, "src/components/pseo/PageShell.tsx"), "utf8").includes("tone === \"hearth\""));

const caseFiles = [
    "src/app/investigations/case-01-seventy-two-hours/page.tsx",
    "src/app/blog/case-01-seventy-two-hours/page.tsx",
    "src/app/blog/page.tsx",
    "src/components/investigations/Case01Chrome.tsx",
    "src/components/investigations/case01-quest.ts",
    "src/lib/investigations/case01.ts",
    "src/styles/case01-quest.css",
    "public/investigations/case-01/scene3d.js",
].map((file) => fs.readFileSync(path.join(repo, file), "utf8"));
const caseText = caseFiles.join("\n");
const caseLower = caseText.toLowerCase();
for (const needle of [
    "bookfunnel",
    "booksprout",
    "free copy",
    "want your free copy",
    "dana fischer",
    "fbi",
    "afghanistan",
    "veteran",
    "chapter 25",
    "nazarick",
    "netherfiend",
    "swytch",
    "grok",
    "coming soon",
    "book one",
    "book 1",
    "local preview",
    "not published",
    "test set",
    FORBIDDEN_ASIN.toLowerCase(),
    "\u2014",
    "\u2013",
]) {
    check(`case 01 copy omits ${JSON.stringify(needle)}`, !caseLower.includes(needle.toLowerCase()));
}
check("case 01 sitemap paths", publicPaths(real, new Date("2026-12-18T12:00:00Z")).some((item) => item.path === "/investigations/case-01-seventy-two-hours/") && publicPaths(real, new Date("2026-12-18T12:00:00Z")).some((item) => item.path === "/blog/case-01-seventy-two-hours/"));
check("sitemap includes team ryan vs team skull", publicPaths(real, new Date("2026-12-30T12:00:00Z")).some((item) => item.path === "/team-ryan-vs-team-skull/"));

const teamVsFiles = [
    "src/app/team-ryan-vs-team-skull/page.tsx",
    "src/components/team-vs/TeamVsArena.tsx",
    "src/lib/team-vs/constants.ts",
].map((file) => fs.readFileSync(path.join(repo, file), "utf8")).join("\n");
const teamVsLower = teamVsFiles.toLowerCase();
for (const needle of [
    "bookfunnel.com",
    "bookfunnel giveaway",
    "free download",
    "book one",
    "coming soon",
    "i'm in",
    "veteran",
    "military",
    "afghanistan",
    "kandahar",
    "dana fischer",
    "instagram",
    "reddit",
    "nazarick",
    "netherfiend",
    "swytch",
    "grok",
    "ryan-kane-series-reading-order",
    "investigations/case-01-seventy-two-hours",
    "blog/case-01-seventy-two-hours",
    "claire",
]) {
    check(`team vs copy omits ${JSON.stringify(needle)}`, !teamVsLower.includes(needle));
}
check("team vs keeps the free copy CTA", teamVsFiles.includes(HUNTED_FREE_COPY_CTA));
check("team vs labels HUNTED as the prequel", teamVsFiles.includes("The Ryan Kane Series Prequel"));
check("team vs uses the Dec 31 campaign UTMs", teamVsFiles.includes("team_ryan_vs_skull_dec31") && teamVsFiles.includes("utm_medium=landing"));
check("team vs review links stay untracked", teamVsFiles.includes("HUNTED_REVIEW_URL") && teamVsFiles.includes("FRACTURED_GROUND_REVIEW_URL") && teamVsFiles.includes("DIGITAL_ASCENT_REVIEW_URL"));
check("team vs uses local fonts only", fs.readFileSync(path.join(repo, "src/app/team-ryan-vs-team-skull/fonts.ts"), "utf8").includes("next/font/local") && !fs.readFileSync(path.join(repo, "src/app/team-ryan-vs-team-skull/page.tsx"), "utf8").includes("next/font/google"));
check("team vs art slots exist", ["ryan.png", "ryan.webp", "skull.png", "skull.webp", "vs-hero.jpg", "vs-hero.webp", "vs-hero-mobile.jpg", "vs-hero-loop.gif", "og.jpg"].every((file) => fs.existsSync(path.join(repo, "public/team-ryan-vs-skull", file))));
check("team vs drops cyan and hot pink", !/#18d8f5|#ff3d9a/i.test(teamVsFiles + fs.readFileSync(path.join(repo, "src/app/team-ryan-vs-team-skull/team-vs.css"), "utf8") + fs.readFileSync(path.join(repo, "src/components/team-vs/TeamVsAdmin.tsx"), "utf8")));
check("team vs uses navy and gold brand tokens", fs.readFileSync(path.join(repo, "src/app/team-ryan-vs-team-skull/team-vs.css"), "utf8").includes("#030a1a") && fs.readFileSync(path.join(repo, "src/app/team-ryan-vs-team-skull/team-vs.css"), "utf8").includes("#d4a827"));
check("team vs redis accepts Upstash and Vercel KV env names", ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"].every((name) => fs.readFileSync(path.join(repo, "src/lib/team-vs/upstash-store.ts"), "utf8").includes(name)));
check("comment filter rejects links", !filterCommentInput("Ada", "Read this at https://spam.example", "").ok);
check("comment filter rejects profanity", !filterCommentInput("Ada", "this is shit writing here", "").ok);
check("comment filter accepts a clean note", filterCommentInput("Ada", "Ryan is the hunter now.", "").ok);
check("comment filter rejects the honeypot", !filterCommentInput("Ada", "Ryan is the hunter now.", "http://bot").ok);

const TEAM_VS_DA_BLOG = `https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=${TEAM_VS_UTM_CAMPAIGN}`;
check("team vs blog url is tracked for its own pages", isTeamVsTrackedUrl(TEAM_VS_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "blog"));
check("team vs blog medium is not a landing url", !isTeamVsTrackedUrl(TEAM_VS_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "landing"));
check("team vs campaign is not a christmas arc url", !isChristmasArcTrackedUrl(TEAM_VS_DA_BLOG, DIGITAL_ASCENT_AMAZON_URL, "blog"));

const teamVsPost = real.posts.find((post) => post.slug === "team-ryan-vs-team-skull");
check("team vs essay is BL-P16", teamVsPost?.id === "BL-P16" && teamVsPost.route === "/blog/team-ryan-vs-team-skull/" && teamVsPost.status === "published");
check("team vs essay uses Dec 30 midnight", teamVsPost?.publishDate === "2026-12-30" && teamVsPost.publishAt === "2026-12-30T00:00:00Z");
check("team vs essay is live at midnight", !!teamVsPost && isLive(teamVsPost, new Date("2026-12-30T00:00:00Z")));
check("team vs essay stays offline a second earlier", !!teamVsPost && !isLive(teamVsPost, new Date("2026-12-29T23:59:59Z")));
check("team vs essay stays in range", !!teamVsPost && teamVsPost.wordCount >= 500 && teamVsPost.wordCount <= 800);
check("team vs essay CTA is Choose your side", teamVsPost?.cta.text === "Choose your side" && teamVsPost.cta.url === "/team-ryan-vs-team-skull/");
check("team vs essay og image is the supplied art", teamVsPost?.ogImage === "/team-ryan-vs-skull/og.jpg");
const dec30 = publicPaths(real, new Date("2026-12-30T00:05:00Z")).map((item) => item.path);
check("sitemap includes the team vs landing and essay", dec30.includes("/team-ryan-vs-team-skull/") && dec30.includes("/blog/team-ryan-vs-team-skull/"));
check("Dec 29 sitemap omits the team vs essay", !publicPaths(real, new Date("2026-12-29T23:00:00Z")).some((item) => item.path === "/blog/team-ryan-vs-team-skull/"));
const teamVsBlogFiles = [
    path.join(repo, "content/blog/team-ryan-vs-team-skull.mdx"),
    path.join(repo, "src/components/pseo/TeamVsPost.tsx"),
    path.join(repo, "src/app/blog/[slug]/page.tsx"),
    path.join(repo, "src/app/blog/[slug]/opengraph-image.tsx"),
].map((file) => fs.readFileSync(file, "utf8"));
const teamVsBlogText = teamVsBlogFiles.join("\n");
for (const needle of [
    "bookfunnel.com",
    "booksprout.co",
    "ryan-kane-series-reading-order",
    "coming soon",
    "Coming soon",
    "I'M IN",
    "I'm in",
    "free download",
    "Book One",
    "Book 1",
    "veteran",
    "military",
    "Afghanistan",
    "Kandahar",
    "Dana Fischer",
    "FBI",
    "Instagram",
    "Reddit",
    "Grok",
    "Nazarick",
    "Netherfiend",
    "Swytch",
    "investigations/case-01-seventy-two-hours",
    "blog/case-01-seventy-two-hours",
]) {
    check(`team vs blog copy omits ${JSON.stringify(needle)}`, !teamVsBlogText.includes(needle));
}
check("team vs blog keeps the HUNTED free copy line", teamVsBlogText.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY."));
check("team vs blog keeps Digital Ascent out now", /out now/i.test(teamVsBlogText));
check("team vs blog keeps the three Amazon ASINs", ["B0HVLDBPVS", "B0H9V75G1M", "B0H9SXX81F"].every((asin) => teamVsBlogText.includes(asin)));
check("team vs blog keeps the Dec 31 campaign UTMs", teamVsBlogText.includes("utm_medium=blog") && teamVsBlogText.includes("utm_campaign=team_ryan_vs_skull_dec31"));
check("team vs blog keeps untracked review links", ["asin=B0H9V75G1M", "asin=B0H9SXX81F", "asin=B0HVLDBPVS"].every((asin) => teamVsBlogText.includes(`https://www.amazon.com/review/create-review?${asin}`)));
check("team vs blog repeats Choose your side", (teamVsBlogText.split("](/team-ryan-vs-team-skull/)").length - 1) >= 2 && teamVsBlogText.includes("Choose your side"));
check("team vs blog names Claire, Sofia and Tony", ["Claire", "Sofia", "Tony"].every((name) => teamVsBlogText.includes(name)));
check("team vs blog uses the landing art", ["vs-hero.jpg", "vs-hero.webp", "vs-hero-mobile.jpg", "ryan.png", "ryan.webp", "skull.png", "skull.webp", "og.jpg"].every((name) => teamVsBlogText.includes(name) && fs.existsSync(path.join(repo, "public/team-ryan-vs-skull", name))));
check("team vs blog fonts stay local", /from ["']next\/font\/local["']/.test(fs.readFileSync(path.join(repo, "src/app/team-ryan-vs-team-skull/fonts.ts"), "utf8")) && !/from ["']next\/font\/google["']/.test(fs.readFileSync(path.join(repo, "src/components/pseo/TeamVsPost.tsx"), "utf8")));
check("team vs blog renderer uses the custom post", fs.readFileSync(path.join(repo, "src/app/blog/[slug]/page.tsx"), "utf8").includes("TEAM_VS_POST_SLUG"));
check("team vs pages hide the BookFunnel giveaway", fs.readFileSync(path.join(repo, "src/components/pseo/PageShell.tsx"), "utf8").includes("tone === \"teamvs\""));
check("case 01 uses the three Amazon constants", ["DIGITAL_ASCENT_AMAZON_URL", "HUNTED_AMAZON_URL", "FRACTURED_GROUND_KINDLE_URL"].every((name) => caseText.includes(name)));
check("case 01 Amazon targets", DIGITAL_ASCENT_AMAZON_URL.endsWith("B0HVLDBPVS") && HUNTED_AMAZON_URL.endsWith("B0H9V75G1M") && FRACTURED_GROUND_KINDLE_URL.endsWith("B0H9SXX81F"));
check("case 01 drop cap is the letter I", caseText.includes('className="dropcap">I</span>') && !caseText.includes("::first-letter"));
check("case 01 quest stays in this browser", caseText.includes("ajghost_case01_v1") && caseText.includes("localStorage") && caseLower.includes("no login"));
check("case 01 keeps the four clues and the gate", ["knock", "notice", "car", "watcher"].every((id) => caseText.includes(id)) && caseText.includes('"72"') && caseText.includes('["knock", "notice", "car", "watcher"]'));
check("case 01 scene falls back", caseText.includes("prefers-reduced-motion") && caseText.includes("pointer: coarse") && caseText.includes("saveData"));
check("case 01 scene module is the light three build", fs.readFileSync(path.join(repo, "public/investigations/case-01/scene3d.js"), "utf8").includes("./vendor/three.module.js"));

if (failed) {
    console.error(`\n${failed} check(s) failed.`);
    process.exit(1);
}
console.log("\nAll content checks passed.");
