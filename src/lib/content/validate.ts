import fs from "node:fs";
import path from "node:path";
import {
    DIGITAL_ASCENT_AMAZON_URL,
    DIGITAL_ASCENT_ARC_URL,
    DIGITAL_ASCENT_REVIEW_URL,
    FORBIDDEN_ASIN,
    FRACTURED_GROUND_KINDLE_URL,
    FRACTURED_GROUND_REVIEW_URL,
    HUNTED_AMAZON_URL,
    HUNTED_BOOKFUNNEL_URL,
    SHE_WAS_NEVER_ALONE_URL,
    THE_DEVOTED_LIE_URL,
    THE_ONES_WORTH_KEEPING_URL,
    COLD_HARD_MURDER_URL,
    BROKEN_CITY_URL,
    THE_EMPTY_BOAT_URL,
    THEIRS_URL,
    STALKER_BOOKFUNNEL_URL,
    GARDEN_OF_LIES_URL,
    HOLLOW_TRUST_URL,
    SHE_WAS_NEVER_ALONE_LONG_URL,
    THE_DIRECTORS_CUT_URL,
    THE_DEADLY_PARTNER_URL,
    ONE_CADETS_REMORSE_URL,
    NINA_KROSS_COLLECTION_CTA,
    FRAMED_BY_THE_DEAD_URL,
    SILENT_NIGHT_PROTOCOL_URL,
    PHANTOM_ORCHESTRA_URL,
    WOMAN_BEHIND_THE_WALLS_URL,
    bareUrl,
    isAllowedAmazonUrl,
    isAllowedPartnerPickUrl,
    isDigitalAscentRetailUrl,
    isHuntedRetailUrl,
    isHuntedUrl,
    isLaunchTrackedUrl,
    isOwnPromoBookUrl,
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
    HUNTED_REVIEW_URL,
} from "@/lib/books";
import { parseBlogFile, parseCityCoords, parseLandingFile, parseMicrobookFile, parseStates } from "@/lib/content/parse";
import { landingPath, stateByCode } from "@/lib/content/states";
import {
    includesPhrase,
    isIsoDate,
    isSlug,
    MONTHLY_CAP,
    monthKey,
    shingles,
    wordCount,
} from "@/lib/content/text";
import type { BlogPost, ContentIndex, LandingPage, MicroBook, StateDoc } from "@/lib/content/types";

export function contentDir(root: string): string {
    return path.join(root, "content");
}

export function readContent(root = process.cwd()): ContentIndex {
    const problems: string[] = [];
    const base = contentDir(root);
    const statesPath = path.join(base, "locations", "states.json");
    const citiesPath = path.join(base, "locations", "cities.json");
    const states = fs.existsSync(statesPath) ? parseStates(statesPath, problems) : [];
    const cities = fs.existsSync(citiesPath) ? parseCityCoords(citiesPath, problems) : [];
    const landings = listFiles(path.join(base, "landing"), ".json").map((file) => parseLandingFile(file, problems)).filter(isPresent);
    const posts = listFiles(path.join(base, "blog"), ".mdx").map((file) => parseBlogFile(file, problems)).filter(isPresent);
    const microbooks = listFiles(path.join(base, "microbooks"), ".md").map((file) => parseMicrobookFile(file, problems)).filter(isPresent);
    return { root, landings, posts, microbooks, states, cities, problems };
}

export function validateContent(index: ContentIndex): string[] {
    const errors = [...index.problems];
    errors.push(...validateStates(index.states));
    errors.push(...validateMicrobooks(index.microbooks));
    errors.push(...validateLandings(index.landings, index.microbooks, index.states));
    errors.push(...validatePosts(index.posts));
    errors.push(...monthlyCapErrors(index.landings.map((item) => item.publishDate).filter(Boolean), "landing pages"));
    errors.push(...monthlyCapErrors(index.posts.map((item) => item.publishDate).filter(Boolean), "blog posts"));
    errors.push(...scanRawContent(index.root));
    return [...new Set(errors)];
}

export function monthlyCapErrors(dates: string[], kind: string, cap = MONTHLY_CAP): string[] {
    const counts = new Map<string, number>();
    for (const date of dates) {
        if (!isIsoDate(date)) continue;
        const key = monthKey(date);
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const errors: string[] = [];
    for (const [month, count] of [...counts.entries()].sort()) {
        if (count > cap) {
            errors.push(`Monthly cap exceeded for ${kind} in ${month}: scheduled ${count}, maximum ${cap}.`);
        }
    }
    return errors;
}

function validateStates(states: StateDoc[]): string[] {
    const errors: string[] = [];
    const titles = new Set<string>();
    for (const state of states) {
        if (!isSlug(state.slug)) errors.push(`content/locations/states.json: \`${state.slug}\` is not a slug.`);
        const known = stateByCode(state.code);
        if (!known || known.slug !== state.slug) {
            errors.push(`content/locations/states.json: ${state.slug} must use its USPS code and slug.`);
        }
        checkLength(errors, `state ${state.slug} seoTitle`, state.seoTitle, 20, 90);
        checkLength(errors, `state ${state.slug} seoDescription`, state.seoDescription, 80, 200);
        if (wordCount(state.intro) < 80) {
            errors.push(`content/locations/states.json: ${state.slug} intro must be at least 80 words.`);
        }
        if (state.intro && !includesPhrase(state.intro, state.name)) {
            errors.push(`content/locations/states.json: ${state.slug} intro must include ${state.name}.`);
        }
        remember(errors, titles, `state title ${state.slug}`, state.seoTitle);
    }
    return errors;
}

function validateMicrobooks(books: MicroBook[]): string[] {
    const errors: string[] = [];
    const ids = new Set<string>();
    const slugs = new Set<string>();
    const seen = new Map<string, string>();
    for (const book of books) {
        if (ids.has(book.id)) errors.push(`${book.file}: duplicate microbook id ${book.id}.`);
        ids.add(book.id);
        if (!isSlug(book.slug)) errors.push(`${book.file}: slug must be lowercase.`);
        if (slugs.has(book.slug)) errors.push(`${book.file}: duplicate slug ${book.slug}.`);
        slugs.add(book.slug);
        const expected = `content/microbooks/${book.slug}.md`;
        if (book.file !== expected) errors.push(`${book.file}: filename must be ${expected}.`);
        if (book.route !== `/free-reads/${book.slug}/`) {
            errors.push(`${book.file}: url_path must be /free-reads/${book.slug}/.`);
        }
        if (!isIsoDate(book.publishDate)) errors.push(`${book.file}: publish_date must be a real YYYY-MM-DD date.`);
        if (!book.logline) errors.push(`${book.file}: logline is required.`);
        if (!book.label) errors.push(`${book.file}: label is required.`);
        if (book.wordCount < 400 || book.wordCount > 3500) {
            errors.push(`${book.file}: story must be 400–3500 words (has ${book.wordCount}).`);
        }
        trackShingles(errors, seen, book.body, book.file, "story");
    }
    return errors;
}

function validateLandings(landings: LandingPage[], books: MicroBook[], states: StateDoc[]): string[] {
    const errors: string[] = [];
    const bookIds = new Set(books.map((book) => book.id));
    const stateSlugs = new Set(states.map((state) => state.slug));
    const routes = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const headlines = new Set<string>();
    const introShingles = new Map<string, string>();
    const statesUsed = new Set<string>();

    for (const page of landings) {
        const expectedFile = `content/landing/${page.slug}.json`;
        if (page.file !== expectedFile) errors.push(`${page.file}: filename must be ${expectedFile}.`);
        if (!isSlug(page.slug)) errors.push(`${page.file}: slug must be lowercase.`);
        const promo = page.pageKind === "promo_derived";
        const state = promo ? undefined : stateByCode(page.stateCode);
        if (!promo && !state) errors.push(`${page.file}: state must be a USPS code such as TX or AZ.`);
        if (!promo && page.pageKind === "state_hub" && page.cityName) {
            errors.push(`${page.file}: state_hub pages set city to null.`);
        }
        if (!promo && page.pageKind === "city" && !page.cityName) {
            errors.push(`${page.file}: city pages need a city name.`);
        }
        if (promo) {
            if (page.stateCode || page.cityName) {
                errors.push(`${page.file}: promo_derived pages set state and city to null.`);
            }
            if (!/^\/thriller-picks\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(page.urlPath)) {
                errors.push(`${page.file}: url_path must be /thriller-picks/{theme}/.`);
            }
            if (page.picks.length) errors.push(`${page.file}: promo pages cannot include partner picks.`);
            const retail = isRetailLaunchLanding(page);
            const winter = isWinterSnowLanding(page);
            const silentNights = isSilentNightsLanding(page);
            const velvetFracture = isVelvetFractureLanding(page);
            const christmasArc = isChristmasArcLanding(page);
            const ownTitles = new Set<string>();
            for (const book of page.ownBooks) {
                if (!isOwnPromoBookUrl(book.url)) {
                    errors.push(`${page.file}: book "${book.title}" must use a HUNTED, FRACTURED GROUND, or Digital Ascent link.`);
                }
                if (!retail && !winter && !silentNights && !velvetFracture && !christmasArc && /hunted/i.test(book.title) && !isHuntedUrl(book.url)) {
                    errors.push(`${page.file}: HUNTED must use the BookFunnel link, not Amazon.`);
                }
                if (ownTitles.has(book.title)) errors.push(`${page.file}: book "${book.title}" is repeated.`);
                ownTitles.add(book.title);
            }
            if (winter) {
                errors.push(...winterLandingErrors(page));
            } else if (silentNights) {
                errors.push(...silentNightsLandingErrors(page));
            } else if (velvetFracture) {
                errors.push(...velvetFractureLandingErrors(page));
            } else if (christmasArc) {
                errors.push(...christmasArcLandingErrors(page));
            } else if (retail) {
                errors.push(...retailLaunchLandingErrors(page));
            } else {
                const hasHunted = page.ownBooks.some((book) => isHuntedUrl(book.url));
                const hasGround = page.ownBooks.some((book) => bareUrl(book.url) === FRACTURED_GROUND_KINDLE_URL);
                const hasAscent = page.ownBooks.some((book) => bareUrl(book.url) === bareUrl(DIGITAL_ASCENT_ARC_URL) && !book.url.includes("?"));
                if (!hasHunted || !hasGround || !hasAscent) {
                    errors.push(`${page.file}: promo pages must link HUNTED on BookFunnel, FRACTURED GROUND on Kindle, and the untracked Digital Ascent ARC.`);
                }
                if (page.reviewLink && page.reviewLink.url !== FRACTURED_GROUND_REVIEW_URL) {
                    errors.push(`${page.file}: review_link must be the untracked FRACTURED GROUND review URL.`);
                }
            }
        } else {
            const expectedPath = landingPath(page.stateCode, page.pageKind === "state_hub" ? null : page.cityName);
            if (page.urlPath !== expectedPath) {
                errors.push(`${page.file}: url_path must be ${expectedPath}.`);
            }
        }
        if (routes.has(page.route)) errors.push(`${page.file}: duplicate route ${page.route}.`);
        routes.add(page.route);
        if (!isIsoDate(page.publishDate)) errors.push(`${page.file}: publish_date must be a real YYYY-MM-DD date.`);
        if (page.publishAt && Number.isNaN(Date.parse(page.publishAt))) {
            errors.push(`${page.file}: publish_at must be an ISO 8601 timestamp.`);
        }
        if (!bookIds.has(page.microbookId)) {
            errors.push(`${page.file}: microbook_id ${page.microbookId || "(missing)"} does not match a file in content/microbooks.`);
        }
        checkLength(errors, `${page.file} title`, page.title, 20, 110);
        checkLength(errors, `${page.file} meta_description`, page.metaDescription, 80, isVelvetFractureLanding(page) ? 220 : 200);
        checkLength(errors, `${page.file} h1`, page.h1, 15, 140);
        checkLength(errors, `${page.file} local_angle.label`, page.localAngle.label, 3, 80);
        const introWords = wordCount(page.intro);
        const introMin = isVelvetFractureLanding(page) || isChristmasArcLanding(page) ? 90 : isWinterSnowLanding(page) || isSilentNightsLanding(page) ? 100 : 150;
        if (introWords < introMin || introWords > 250) {
            errors.push(`${page.file}: intro must be ${introMin}–250 words so the page is not a thin copy of the shared story (has ${introWords}).`);
        }
        if (wordCount(page.localAngle.description) < 8) {
            errors.push(`${page.file}: local_angle.description must be at least 8 words.`);
        }
        if (page.huntedHook.text.length < 8) errors.push(`${page.file}: hunted_hook.text is too short.`);
        const place = page.cityName ?? state?.name ?? "";
        const stateName = state?.name ?? "";
        if (page.pageKind === "city" && place) {
            for (const [field, value] of [
                ["title", page.title],
                ["meta_description", page.metaDescription],
                ["h1", page.h1],
                ["intro", page.intro],
            ] as const) {
                if (value && !includesPhrase(value, place)) {
                    errors.push(`${page.file}: ${field} must include the city name ${place}.`);
                }
            }
        }
        if (!promo && stateName && page.intro && !includesPhrase(page.intro, stateName)) {
            errors.push(`${page.file}: intro must include the state name ${stateName}.`);
        }
        if (page.example && page.intro && !includesPhrase(page.intro, "example")) {
            errors.push(`${page.file}: example pages must say "example" in the intro.`);
        }
        const winterLaunch = isWinterSnowLanding(page);
        const silentNightsLaunch = isSilentNightsLanding(page);
        const velvetFractureLaunch = isVelvetFractureLanding(page);
        const christmasArcLaunch = isChristmasArcLanding(page);
        const retailLaunch = page.pageKind === "promo_derived" && isRetailLaunchLanding(page) && !winterLaunch && !silentNightsLaunch && !velvetFractureLaunch && !christmasArcLaunch;
        if (winterLaunch) {
            if (!isWinterTrackedUrl(page.cta.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
                errors.push(`${page.file}: cta.url must be the Digital Ascent Amazon link with utm_source=ajghost_site, utm_medium=landing, and utm_campaign=${WINTER_UTM_CAMPAIGN}.`);
            }
        } else if (silentNightsLaunch) {
            if (!isSilentNightsTrackedUrl(page.cta.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
                errors.push(`${page.file}: cta.url must be the Digital Ascent Amazon link with utm_source=ajghost_site, utm_medium=landing, and utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}.`);
            }
        } else if (velvetFractureLaunch) {
            if (!isVelvetFractureTrackedUrl(page.cta.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
                errors.push(`${page.file}: cta.url must be the Digital Ascent Amazon link with utm_source=ajghost_site, utm_medium=landing, and utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}.`);
            }
        } else if (christmasArcLaunch) {
            if (!isChristmasArcTrackedUrl(page.cta.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
                errors.push(`${page.file}: cta.url must be the Digital Ascent Amazon link with utm_source=ajghost_site, utm_medium=landing, and utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}.`);
            }
        } else if (retailLaunch) {
            if (!isLaunchTrackedUrl(page.cta.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
                errors.push(`${page.file}: cta.url must be the Digital Ascent Amazon link with utm_source=ajghost_site, utm_medium=landing, and utm_campaign set to dec15_da_launch or dec14_18_swaps.`);
            }
            if (page.cta.urlTracked && !isLaunchTrackedUrl(page.cta.urlTracked, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
                errors.push(`${page.file}: cta.url_tracked must stay on the tracked Digital Ascent Amazon link.`);
            }
        } else {
            if (!isHuntedUrl(page.cta.url)) {
                errors.push(`${page.file}: cta.url must be ${HUNTED_BOOKFUNNEL_URL} (a query string for tracking is fine).`);
            }
            if (page.cta.urlTracked && !isHuntedUrl(page.cta.urlTracked)) {
                errors.push(`${page.file}: cta.url_tracked must stay on the HUNTED BookFunnel link.`);
            }
        }
        for (const link of page.secondaryLinks) {
            const huntedRetail = (retailLaunch && isLaunchTrackedUrl(link.url, HUNTED_AMAZON_URL, "landing"))
                || (winterLaunch && isWinterTrackedUrl(link.url, HUNTED_AMAZON_URL, "landing"))
                || (silentNightsLaunch && isSilentNightsTrackedUrl(link.url, HUNTED_AMAZON_URL, "landing"))
                || (velvetFractureLaunch && isVelvetFractureTrackedUrl(link.url, HUNTED_AMAZON_URL, "landing"))
                || (christmasArcLaunch && isChristmasArcTrackedUrl(link.url, HUNTED_AMAZON_URL, "landing"));
            if (!isAllowedAmazonUrl(link.url) && stripUrl(link.url) !== DIGITAL_ASCENT_ARC_URL && !huntedRetail) {
                errors.push(`${page.file}: secondary link ${link.url} is not an allowed book link.`);
            }
        }
        const pickUrls = new Set<string>();
        for (const pick of page.picks) {
            if (!isAllowedPartnerPickUrl(pick.url)) {
                errors.push(`${page.file}: pick "${pick.title}" must use an allowed partner link.`);
            }
            const key = stripUrl(pick.url);
            if (pickUrls.has(key)) errors.push(`${page.file}: partner link ${key} is repeated.`);
            pickUrls.add(key);
        }
        if (state) statesUsed.add(state.slug);
        remember(errors, titles, `${page.file} title`, page.title);
        remember(errors, descriptions, `${page.file} meta_description`, page.metaDescription);
        remember(errors, headlines, `${page.file} h1`, page.h1);
        if (!silentNightsLaunch && !velvetFractureLaunch && !christmasArcLaunch) {
            trackShingles(errors, introShingles, page.intro, page.file, "intro", winterLaunch);
        }
    }

    for (const slug of statesUsed) {
        if (!stateSlugs.has(slug)) {
            errors.push(`content/locations/states.json: add ${slug} so the state directory is not a thin list.`);
        }
    }
    return errors;
}

function validatePosts(posts: BlogPost[]): string[] {
    const errors: string[] = [];
    const slugs = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const hooks = new Set<string>();
    const bodyShingles = new Map<string, string>();
    for (const post of posts) {
        if (!isSlug(post.slug)) errors.push(`${post.file}: slug must be lowercase.`);
        if (post.file !== `content/blog/${post.slug}.mdx`) {
            errors.push(`${post.file}: filename must be content/blog/${post.slug}.mdx.`);
        }
        if (slugs.has(post.slug)) errors.push(`${post.file}: duplicate slug ${post.slug}.`);
        slugs.add(post.slug);
        if (post.route !== `/blog/${post.slug}/`) errors.push(`${post.file}: url_path must be /blog/${post.slug}/.`);
        if (!isIsoDate(post.publishDate)) errors.push(`${post.file}: publish_date must be a real YYYY-MM-DD date.`);
        checkLength(errors, `${post.file} title`, post.title, 20, 110);
        checkLength(errors, `${post.file} meta_description`, post.metaDescription, 80, 200);
        checkLength(errors, `${post.file} hook`, post.hook, 20, 180);
        if (!post.categorySlug) errors.push(`${post.file}: category is required.`);
        if (post.tags.length < 2 || post.tags.length > 6) errors.push(`${post.file}: use 2 to 6 tags.`);
        if (post.social.xThread.length < 3 || post.social.xThread.length > 8) {
            errors.push(`${post.file}: social.xThread needs 3 to 8 posts.`);
        }
        for (const tweet of post.social.xThread) {
            if (tweet.length < 20 || tweet.length > 280) errors.push(`${post.file}: each X post must be 20–280 characters.`);
        }
        if (post.social.carousel.length < 3 || post.social.carousel.length > 8) {
            errors.push(`${post.file}: social.carousel needs 3 to 8 slides.`);
        }
        for (const slide of post.social.carousel) {
            if (slide.length < 10 || slide.length > 200) errors.push(`${post.file}: each carousel slide must be 10–200 characters.`);
        }
        checkLength(errors, `${post.file} shortFormHook`, post.social.shortFormHook, 20, 160);
        if (post.sourcePromo && (post.sourcePromo.length > 300 || /[\r\n]/.test(post.sourcePromo))) {
            errors.push(`${post.file}: source_promo must be a single line of at most 300 characters.`);
        }
        if (post.wordCount < 280) errors.push(`${post.file}: body must be at least 280 words (has ${post.wordCount}).`);
        const winterPost = isWinterSnowPost(post);
        const silentNightsPost = isSilentNightsPost(post);
        const velvetFracturePost = isVelvetFracturePost(post);
        const christmasArcPost = isChristmasArcPost(post);
        const teamVsPost = isTeamVsPost(post);
        const hasLibraryLink = /\]\((\/free-thriller\/|\/free-reads\/|\/blog\/)/.test(post.body);
        const hasWinterLanding = winterPost && /\]\(\/thriller-picks\/winter-night-thrillers\/\)/.test(post.body);
        const hasSilentNightsLanding = silentNightsPost && /\]\(\/thriller-picks\/silent-nights-darker-secrets\/\)/.test(post.body);
        const hasVelvetFractureLanding = velvetFracturePost && /\]\(\/thriller-picks\/velvet-fracture-ryan-kane\/\)/.test(post.body);
        const hasChristmasArcLanding = christmasArcPost && /\]\(\/thriller-picks\/digital-ascent-christmas-arc\/\)/.test(post.body);
        const hasTeamVsLanding = teamVsPost && /\]\(\/team-ryan-vs-team-skull\/\)/.test(post.body);
        if (!hasLibraryLink && !hasWinterLanding && !hasSilentNightsLanding && !hasVelvetFractureLanding && !hasChristmasArcLanding && !hasTeamVsLanding) {
            errors.push(`${post.file}: body must link to a /free-thriller/, /free-reads/, or /blog/ URL.`);
        }
        if (winterPost) {
            errors.push(...winterPostErrors(post));
        } else if (silentNightsPost) {
            errors.push(...silentNightsPostErrors(post));
        } else if (velvetFracturePost) {
            errors.push(...velvetFracturePostErrors(post));
        } else if (christmasArcPost) {
            errors.push(...christmasArcPostErrors(post));
        } else if (teamVsPost) {
            errors.push(...teamVsPostErrors(post));
        } else if (isRetailLaunchPost(post)) {
            errors.push(...retailLaunchPostErrors(post));
        } else {
            if (!post.body.includes("<BookCta") && !post.body.includes(HUNTED_BOOKFUNNEL_URL)) {
                errors.push(`${post.file}: include <BookCta /> or the HUNTED BookFunnel URL.`);
            }
            if (post.cta.url && !isHuntedUrl(post.cta.url) && !isUntrackedDigitalAscentUrl(post.cta.url)) {
                errors.push(`${post.file}: cta.url must be the HUNTED BookFunnel link or the untracked Digital Ascent ARC link.`);
            }
            if (post.body.includes(HUNTED_AMAZON_URL) || post.internalLinks.some((link) => isHuntedRetailUrl(link.url))) {
                errors.push(`${post.file}: HUNTED stays on BookFunnel except on a Digital Ascent Amazon launch post.`);
            }
        }
        if (post.example && !includesPhrase(`${post.title} ${post.body.slice(0, 500)}`, "example")) {
            errors.push(`${post.file}: example posts must say "example" in the title or opening.`);
        }
        remember(errors, titles, `${post.file} title`, post.title);
        remember(errors, descriptions, `${post.file} meta_description`, post.metaDescription);
        remember(errors, hooks, `${post.file} hook`, post.hook);
        if (!silentNightsPost && !velvetFracturePost && !christmasArcPost && !teamVsPost) {
            trackShingles(errors, bodyShingles, post.body, post.file, "body", winterPost);
        }
    }
    return errors;
}

function scanRawContent(root: string): string[] {
    const errors: string[] = [];
    const base = contentDir(root);
    if (!fs.existsSync(base)) return errors;
    for (const file of walk(base).filter((item) => /\.(mdx|md|json|txt|yml|yaml)$/.test(item))) {
        const text = fs.readFileSync(file, "utf8");
        const relPath = path.relative(root, file).split(path.sep).join("/");
        if (relPath.startsWith("plans/")) continue;
        if (text.toUpperCase().includes(FORBIDDEN_ASIN)) {
            errors.push(`${relPath}: contains forbidden ASIN ${FORBIDDEN_ASIN}.`);
        }
        const amazon = text.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
        const medium = relPath.startsWith("content/blog/") ? "blog" : relPath.startsWith("content/landing/") ? "landing" : null;
        const retailFile = text.includes(DIGITAL_ASCENT_AMAZON_URL);
        for (const url of amazon) {
            if (isAllowedAmazonUrl(url)) continue;
            const huntedOnLaunch = Boolean(
                retailFile
                && medium
                && !text.toLowerCase().includes("bookfunnel.com")
                && (
                    isLaunchTrackedUrl(url, HUNTED_AMAZON_URL, medium)
                    || isWinterTrackedUrl(url, HUNTED_AMAZON_URL, medium)
                    || isSilentNightsTrackedUrl(url, HUNTED_AMAZON_URL, medium)
                    || isVelvetFractureTrackedUrl(url, HUNTED_AMAZON_URL, medium)
                    || isChristmasArcTrackedUrl(url, HUNTED_AMAZON_URL, medium)
                    || isTeamVsTrackedUrl(url, HUNTED_AMAZON_URL, medium)
                ),
            );
            if (huntedOnLaunch) continue;
            errors.push(`${relPath}: Amazon URL ${stripUrl(url)} is not allowed. HUNTED uses BookFunnel, except the tracked Amazon link on a Digital Ascent launch page. Other Amazon links must be Digital Ascent, Fractured Ground, or a named partner book.`);
        }
        if (retailFile && text.toLowerCase().includes("bookfunnel.com")) {
            errors.push(`${relPath}: Amazon launch pages cannot include a BookFunnel link.`);
        }
        if (text.includes("booksprout.co") && !text.includes(DIGITAL_ASCENT_ARC_URL)) {
            errors.push(`${relPath}: BookSprout links must use the Digital Ascent ARC URL.`);
        }
        for (const partner of [
            SHE_WAS_NEVER_ALONE_URL,
            THE_DEVOTED_LIE_URL,
            THE_ONES_WORTH_KEEPING_URL,
            COLD_HARD_MURDER_URL,
            BROKEN_CITY_URL,
            THE_EMPTY_BOAT_URL,
            THEIRS_URL,
            STALKER_BOOKFUNNEL_URL,
            GARDEN_OF_LIES_URL,
            HOLLOW_TRUST_URL,
            SHE_WAS_NEVER_ALONE_LONG_URL,
            THE_DIRECTORS_CUT_URL,
            THE_DEADLY_PARTNER_URL,
            ONE_CADETS_REMORSE_URL,
            NINA_KROSS_COLLECTION_CTA,
            FRAMED_BY_THE_DEAD_URL,
            SILENT_NIGHT_PROTOCOL_URL,
            PHANTOM_ORCHESTRA_URL,
            WOMAN_BEHIND_THE_WALLS_URL,
        ]) {
            const count = partnerCount(text, partner);
            if (count > 1) errors.push(`${relPath}: partner link ${partner} appears ${count} times. Use it once.`);
        }
    }
    return errors;
}

function partnerCount(text: string, partner: string): number {
    if (partner.toLowerCase().includes("bookhip.com")) {
        const needle = partner.toLowerCase();
        const haystack = text.toLowerCase();
        let count = 0;
        let from = 0;
        while (from <= haystack.length) {
            const index = haystack.indexOf(needle, from);
            if (index === -1) break;
            count += 1;
            from = index + needle.length;
        }
        return count;
    }
    return text.split(partner).length - 1;
}

function isRetailLaunchLanding(page: LandingPage): boolean {
    if (isWinterSnowLanding(page) || isSilentNightsLanding(page) || isVelvetFractureLanding(page) || isChristmasArcLanding(page)) return false;
    if (isDigitalAscentRetailUrl(page.cta.url)) return true;
    return page.ownBooks.some((book) => /digital ascent/i.test(book.title) && isDigitalAscentRetailUrl(book.url));
}

function isRetailLaunchPost(post: BlogPost): boolean {
    if (isWinterSnowPost(post) || isSilentNightsPost(post) || isVelvetFracturePost(post) || isChristmasArcPost(post)) return false;
    return isDigitalAscentRetailUrl(post.cta.url);
}

function usesWinterCampaign(url: string): boolean {
    try {
        return new URL(url).searchParams.get("utm_campaign") === WINTER_UTM_CAMPAIGN;
    } catch {
        return false;
    }
}

function usesSilentNightsCampaign(url: string): boolean {
    try {
        return new URL(url).searchParams.get("utm_campaign") === SILENT_NIGHTS_UTM_CAMPAIGN;
    } catch {
        return false;
    }
}

function usesVelvetFractureCampaign(url: string): boolean {
    try {
        return new URL(url).searchParams.get("utm_campaign") === VELVET_FRACTURE_UTM_CAMPAIGN;
    } catch {
        return false;
    }
}

function usesChristmasArcCampaign(url: string): boolean {
    try {
        return new URL(url).searchParams.get("utm_campaign") === CHRISTMAS_ARC_UTM_CAMPAIGN;
    } catch {
        return false;
    }
}

function isWinterSnowLanding(page: LandingPage): boolean {
    if (page.pageKind !== "promo_derived") return false;
    return [page.cta.url, ...page.ownBooks.map((book) => book.url), ...page.secondaryLinks.map((link) => link.url)].some(usesWinterCampaign);
}

function isWinterSnowPost(post: BlogPost): boolean {
    if (isWinterTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) return true;
    if (post.body.includes(`utm_campaign=${WINTER_UTM_CAMPAIGN}`)) return true;
    return post.internalLinks.some((link) => usesWinterCampaign(link.url));
}

function isSilentNightsLanding(page: LandingPage): boolean {
    if (page.pageKind !== "promo_derived") return false;
    return [page.cta.url, ...page.ownBooks.map((book) => book.url), ...page.secondaryLinks.map((link) => link.url)].some(usesSilentNightsCampaign);
}

function isSilentNightsPost(post: BlogPost): boolean {
    if (isSilentNightsTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) return true;
    if (post.body.includes(`utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}`)) return true;
    return post.internalLinks.some((link) => usesSilentNightsCampaign(link.url));
}

function isVelvetFractureLanding(page: LandingPage): boolean {
    if (page.pageKind !== "promo_derived") return false;
    return [page.cta.url, ...page.ownBooks.map((book) => book.url), ...page.secondaryLinks.map((link) => link.url)].some(usesVelvetFractureCampaign);
}

function isVelvetFracturePost(post: BlogPost): boolean {
    if (isVelvetFractureTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) return true;
    if (post.body.includes(`utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}`)) return true;
    return post.internalLinks.some((link) => usesVelvetFractureCampaign(link.url));
}

function isChristmasArcLanding(page: LandingPage): boolean {
    if (page.pageKind !== "promo_derived") return false;
    return [page.cta.url, ...page.ownBooks.map((book) => book.url), ...page.secondaryLinks.map((link) => link.url)].some(usesChristmasArcCampaign);
}

function isChristmasArcPost(post: BlogPost): boolean {
    if (isChristmasArcTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) return true;
    if (post.body.includes(`utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}`)) return true;
    return post.internalLinks.some((link) => usesChristmasArcCampaign(link.url));
}

function usesTeamVsCampaign(url: string): boolean {
    try {
        return new URL(url).searchParams.get("utm_campaign") === TEAM_VS_UTM_CAMPAIGN;
    } catch {
        return false;
    }
}

function isTeamVsPost(post: BlogPost): boolean {
    if (post.slug === "team-ryan-vs-team-skull") return true;
    if (post.cta.url === "/team-ryan-vs-team-skull/") return true;
    if (post.body.includes(`utm_campaign=${TEAM_VS_UTM_CAMPAIGN}`)) return true;
    return post.internalLinks.some((link) => usesTeamVsCampaign(link.url) || link.url === "/team-ryan-vs-team-skull/");
}

const WINTER_COVERS: Record<string, string> = {
    "digital ascent": "/winter-night/digital_ascent_600.jpg",
    hunted: "/winter-night/hunted_600.jpg",
    "fractured ground": "/winter-night/fractured_ground_600.jpg",
};

function winterCoverFor(title: string): string | undefined {
    const key = title.trim().toLowerCase();
    return WINTER_COVERS[key];
}

function winterLandingErrors(page: LandingPage): string[] {
    const errors: string[] = [];
    const file = page.file;
    const ascent = page.ownBooks.find((book) => /digital ascent/i.test(book.title));
    const hunted = page.ownBooks.find((book) => /^hunted$/i.test(book.title));
    const ground = page.ownBooks.find((book) => /fractured ground/i.test(book.title));
    if (!ascent || !isWinterTrackedUrl(ascent.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
        errors.push(`${file}: Digital Ascent must use the tracked Amazon link (utm_medium=landing, utm_campaign=${WINTER_UTM_CAMPAIGN}).`);
    }
    if (!hunted || !isWinterTrackedUrl(hunted.url, HUNTED_AMAZON_URL, "landing")) {
        errors.push(`${file}: HUNTED on a winter page must use https://www.amazon.com/dp/B0H9V75G1M with the winter UTMs, not BookFunnel.`);
    }
    if (hunted && hunted.cover !== WINTER_COVERS.hunted) {
        errors.push(`${file}: HUNTED must use ${WINTER_COVERS.hunted}.`);
    }
    if (hunted && !`${hunted.kicker} ${hunted.alt} ${hunted.blurb}`.includes("The Ryan Kane Series Prequel")) {
        errors.push(`${file}: HUNTED must be called "The Ryan Kane Series Prequel".`);
    }
    if (!ground || !isWinterTrackedUrl(ground.url, FRACTURED_GROUND_KINDLE_URL, "landing")) {
        errors.push(`${file}: FRACTURED GROUND must use the Kindle link with the winter UTMs.`);
    }
    for (const book of page.ownBooks) {
        const expected = winterCoverFor(book.title);
        if (expected && book.cover !== expected) {
            errors.push(`${file}: ${book.title} must use ${expected}.`);
        }
    }
    const groundCard = ground ? `${ground.kicker} ${ground.hook} ${ground.blurb} ${ground.cta} ${ground.alt}` : "";
    if (/\bbook\s*(one|two|three|[123])\b/i.test(groundCard)) {
        errors.push(`${file}: FRACTURED GROUND copy cannot include a book number.`);
    }
    const urls = [
        page.cta.url,
        page.cta.urlTracked ?? "",
        ...page.secondaryLinks.map((link) => link.url),
        ...page.ownBooks.map((book) => book.url),
        page.reviewLink?.url ?? "",
        ...page.linkCards.map((link) => link.url),
        ...page.internalLinks,
    ];
    if (urls.some((url) => /bookfunnel\.com/i.test(url))) {
        errors.push(`${file}: winter pages cannot include a BookFunnel link.`);
    }
    if (urls.some((url) => /booksprout\.co/i.test(url))) {
        errors.push(`${file}: winter pages cannot include a BookSprout link.`);
    }
    if (urls.some((url) => url.includes("/blog/ryan-kane-series-reading-order"))) {
        errors.push(`${file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (page.reviewLink?.url !== FRACTURED_GROUND_REVIEW_URL) {
        errors.push(`${file}: review_link must be the untracked FRACTURED GROUND review URL.`);
    }
    const prose = [
        page.title,
        page.metaDescription,
        page.h1,
        page.intro,
        page.localAngle.label,
        page.localAngle.description,
        page.huntedHook.text,
        page.cta.text,
        ...page.ownBooks.flatMap((book) => [book.kicker, book.hook, book.blurb, book.cta, book.alt]),
        ...page.secondaryLinks.map((link) => link.text),
        ...page.linkCards.map((link) => link.text),
        page.reviewLink?.text ?? "",
    ].join("\n");
    errors.push(...winterProseErrors(file, prose));
    errors.push(...sharedCampaignErrors(file, urls));
    return errors;
}

function winterPostErrors(post: BlogPost): string[] {
    const errors: string[] = [];
    if (!isWinterTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) {
        errors.push(`${post.file}: cta.url must be the Digital Ascent Amazon link with utm_medium=blog and utm_campaign=${WINTER_UTM_CAMPAIGN}.`);
    }
    if (post.wordCount > 500) {
        errors.push(`${post.file}: winter posts must be 280–500 words (has ${post.wordCount}).`);
    }
    const linkBlob = [post.cta.url, ...post.internalLinks.map((link) => link.url), post.body].join("\n");
    if (/bookfunnel\.com/i.test(linkBlob)) {
        errors.push(`${post.file}: winter posts cannot include a BookFunnel link.`);
    }
    if (/booksprout\.co/i.test(linkBlob)) {
        errors.push(`${post.file}: winter posts cannot include a BookSprout link.`);
    }
    if (linkBlob.includes("/blog/ryan-kane-series-reading-order")) {
        errors.push(`${post.file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (!post.body.includes("](/thriller-picks/winter-night-thrillers/)")) {
        errors.push(`${post.file}: body must link to /thriller-picks/winter-night-thrillers/.`);
    }
    const huntedLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9V75G1M[^\s)"']*/gi) ?? []),
    ];
    for (const url of huntedLinks) {
        if (!isHuntedRetailUrl(url)) continue;
        if (!isWinterTrackedUrl(url, HUNTED_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: HUNTED links must use the Amazon product URL with utm_medium=blog and utm_campaign=${WINTER_UTM_CAMPAIGN}.`);
        }
    }
    const prose = [
        proseWithoutLinks(post.body),
        post.title,
        post.metaDescription,
        post.hook,
        post.cta.text,
        ...post.social.xThread,
        ...post.social.carousel,
        post.social.shortFormHook,
        ...post.internalLinks.map((link) => link.text),
    ].join("\n");
    errors.push(...winterProseErrors(post.file, prose));
    const bodyAmazon = post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
    errors.push(...sharedCampaignErrors(post.file, [post.cta.url, ...post.internalLinks.map((link) => link.url), ...bodyAmazon]));
    return errors;
}

const SILENT_NIGHTS_COVERS: Record<string, string> = {
    "digital ascent": "/silent-nights/digital_ascent_600.jpg",
    hunted: "/silent-nights/hunted_600.jpg",
    "fractured ground": "/silent-nights/fractured_ground_600.jpg",
};

function silentNightsCoverFor(title: string): string | undefined {
    const key = title.trim().toLowerCase();
    return SILENT_NIGHTS_COVERS[key];
}

function silentNightsLandingErrors(page: LandingPage): string[] {
    const errors: string[] = [];
    const file = page.file;
    const ascent = page.ownBooks.find((book) => /digital ascent/i.test(book.title));
    const hunted = page.ownBooks.find((book) => /^hunted$/i.test(book.title));
    const ground = page.ownBooks.find((book) => /fractured ground/i.test(book.title));
    if (!ascent || !isSilentNightsTrackedUrl(ascent.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
        errors.push(`${file}: Digital Ascent must use the tracked Amazon link (utm_medium=landing, utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}).`);
    }
    if (!hunted || !isSilentNightsTrackedUrl(hunted.url, HUNTED_AMAZON_URL, "landing")) {
        errors.push(`${file}: HUNTED on a Silent Nights page must use https://www.amazon.com/dp/B0H9V75G1M with the Silent Nights UTMs, not BookFunnel.`);
    }
    if (hunted && hunted.cover !== SILENT_NIGHTS_COVERS.hunted) {
        errors.push(`${file}: HUNTED must use ${SILENT_NIGHTS_COVERS.hunted}.`);
    }
    if (hunted && !`${hunted.kicker} ${hunted.alt} ${hunted.blurb}`.includes("The Ryan Kane Series Prequel")) {
        errors.push(`${file}: HUNTED must be called "The Ryan Kane Series Prequel".`);
    }
    if (!ground || !isSilentNightsTrackedUrl(ground.url, FRACTURED_GROUND_KINDLE_URL, "landing")) {
        errors.push(`${file}: FRACTURED GROUND must use the Kindle link with the Silent Nights UTMs.`);
    }
    for (const book of page.ownBooks) {
        const expected = silentNightsCoverFor(book.title);
        if (expected && book.cover !== expected) {
            errors.push(`${file}: ${book.title} must use ${expected}.`);
        }
    }
    const groundCard = ground ? `${ground.kicker} ${ground.hook} ${ground.blurb} ${ground.cta} ${ground.alt}` : "";
    if (/\bbook\s*(one|two|three|[123])\b/i.test(groundCard)) {
        errors.push(`${file}: FRACTURED GROUND copy cannot include a book number.`);
    }
    const urls = [
        page.cta.url,
        page.cta.urlTracked ?? "",
        ...page.secondaryLinks.map((link) => link.url),
        ...page.ownBooks.map((book) => book.url),
        page.reviewLink?.url ?? "",
        ...page.linkCards.map((link) => link.url),
        ...page.internalLinks,
    ];
    if (urls.some((url) => /bookfunnel\.com/i.test(url))) {
        errors.push(`${file}: Silent Nights pages cannot include a BookFunnel link.`);
    }
    if (urls.some((url) => /booksprout\.co/i.test(url))) {
        errors.push(`${file}: Silent Nights pages cannot include a BookSprout link.`);
    }
    if (urls.some((url) => url.includes("/blog/ryan-kane-series-reading-order"))) {
        errors.push(`${file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (page.reviewLink?.url !== FRACTURED_GROUND_REVIEW_URL) {
        errors.push(`${file}: review_link must be the untracked FRACTURED GROUND review URL.`);
    }
    const prose = [
        page.title,
        page.metaDescription,
        page.h1,
        page.intro,
        page.localAngle.label,
        page.localAngle.description,
        page.huntedHook.text,
        page.cta.text,
        ...page.ownBooks.flatMap((book) => [book.kicker, book.hook, book.blurb, book.cta, book.alt]),
        ...page.secondaryLinks.map((link) => link.text),
        ...page.linkCards.map((link) => link.text),
        page.reviewLink?.text ?? "",
    ].join("\n");
    errors.push(...silentNightsProseErrors(file, prose));
    errors.push(...sharedCampaignErrors(file, urls));
    return errors;
}

function silentNightsPostErrors(post: BlogPost): string[] {
    const errors: string[] = [];
    if (!isSilentNightsTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) {
        errors.push(`${post.file}: cta.url must be the Digital Ascent Amazon link with utm_medium=blog and utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}.`);
    }
    if (post.wordCount > 500) {
        errors.push(`${post.file}: Silent Nights posts must be 280–500 words (has ${post.wordCount}).`);
    }
    const linkBlob = [post.cta.url, ...post.internalLinks.map((link) => link.url), post.body].join("\n");
    if (/bookfunnel\.com/i.test(linkBlob)) {
        errors.push(`${post.file}: Silent Nights posts cannot include a BookFunnel link.`);
    }
    if (/booksprout\.co/i.test(linkBlob)) {
        errors.push(`${post.file}: Silent Nights posts cannot include a BookSprout link.`);
    }
    if (linkBlob.includes("/blog/ryan-kane-series-reading-order")) {
        errors.push(`${post.file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (!post.body.includes("](/thriller-picks/silent-nights-darker-secrets/)")) {
        errors.push(`${post.file}: body must link to /thriller-picks/silent-nights-darker-secrets/.`);
    }
    if (!post.body.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY.")) {
        errors.push(`${post.file}: keep the approved HUNTED CTA line.`);
    }
    const huntedLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9V75G1M[^\s)"']*/gi) ?? []),
    ];
    for (const url of huntedLinks) {
        if (!isHuntedRetailUrl(url)) continue;
        if (!isSilentNightsTrackedUrl(url, HUNTED_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: HUNTED links must use the Amazon product URL with utm_medium=blog and utm_campaign=${SILENT_NIGHTS_UTM_CAMPAIGN}.`);
        }
    }
    const prose = [
        proseWithoutLinks(post.body),
        post.title,
        post.metaDescription,
        post.hook,
        post.cta.text,
        ...post.social.xThread,
        ...post.social.carousel,
        post.social.shortFormHook,
        ...post.internalLinks.map((link) => link.text),
    ].join("\n");
    errors.push(...silentNightsProseErrors(post.file, prose));
    const bodyAmazon = post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
    errors.push(...sharedCampaignErrors(post.file, [post.cta.url, ...post.internalLinks.map((link) => link.url), ...bodyAmazon]));
    return errors;
}

function silentNightsProseErrors(file: string, prose: string): string[] {
    const errors: string[] = [];
    if (/coming soon/i.test(prose) || /content prep only/i.test(prose) || /draft preview/i.test(prose) || /not published/i.test(prose)) {
        errors.push(`${file}: Silent Nights pages cannot include draft or coming-soon notes.`);
    }
    if (/links block/i.test(prose)) {
        errors.push(`${file}: the links block is a reference list, not page content.`);
    }
    if (/\bbook\s*(one|1)\b/i.test(prose)) {
        errors.push(`${file}: HUNTED is The Ryan Kane Series Prequel, never Book One.`);
    }
    if (/patricia|neary|b0hs59g6mb/i.test(prose)) {
        errors.push(`${file}: Silent Nights pages promote only Digital Ascent, HUNTED, and FRACTURED GROUND.`);
    }
    return errors;
}

const VELVET_FRACTURE_COVERS: Record<string, string> = {
    "digital ascent": "/velvet-fracture/digital_ascent_600.jpg",
    hunted: "/velvet-fracture/hunted_600.jpg",
    "fractured ground": "/velvet-fracture/fractured_ground_600.jpg",
};

function velvetFractureCoverFor(title: string): string | undefined {
    const key = title.trim().toLowerCase();
    return VELVET_FRACTURE_COVERS[key];
}

function velvetFractureLandingErrors(page: LandingPage): string[] {
    const errors: string[] = [];
    const file = page.file;
    const ascent = page.ownBooks.find((book) => /digital ascent/i.test(book.title));
    const hunted = page.ownBooks.find((book) => /^hunted$/i.test(book.title));
    const ground = page.ownBooks.find((book) => /fractured ground/i.test(book.title));
    if (!ascent || !isVelvetFractureTrackedUrl(ascent.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
        errors.push(`${file}: Digital Ascent must use the tracked Amazon link (utm_medium=landing, utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}).`);
    }
    if (!hunted || !isVelvetFractureTrackedUrl(hunted.url, HUNTED_AMAZON_URL, "landing")) {
        errors.push(`${file}: HUNTED on a Velvet Fracture page must use https://www.amazon.com/dp/B0H9V75G1M with the Velvet Fracture UTMs, not BookFunnel.`);
    }
    if (hunted && hunted.cover !== VELVET_FRACTURE_COVERS.hunted) {
        errors.push(`${file}: HUNTED must use ${VELVET_FRACTURE_COVERS.hunted}.`);
    }
    if (hunted && !`${hunted.kicker} ${hunted.alt} ${hunted.blurb}`.includes("The Ryan Kane Series Prequel")) {
        errors.push(`${file}: HUNTED must be called "The Ryan Kane Series Prequel".`);
    }
    if (!ground || !isVelvetFractureTrackedUrl(ground.url, FRACTURED_GROUND_KINDLE_URL, "landing")) {
        errors.push(`${file}: FRACTURED GROUND must use the Kindle link with the Velvet Fracture UTMs.`);
    }
    for (const book of page.ownBooks) {
        const expected = velvetFractureCoverFor(book.title);
        if (expected && book.cover !== expected) {
            errors.push(`${file}: ${book.title} must use ${expected}.`);
        }
    }
    const groundCard = ground ? `${ground.kicker} ${ground.hook} ${ground.blurb} ${ground.cta} ${ground.alt}` : "";
    if (/\bbook\s*(one|two|three|[123])\b/i.test(groundCard)) {
        errors.push(`${file}: FRACTURED GROUND copy cannot include a book number.`);
    }
    const urls = [
        page.cta.url,
        page.cta.urlTracked ?? "",
        ...page.secondaryLinks.map((link) => link.url),
        ...page.ownBooks.map((book) => book.url),
        page.reviewLink?.url ?? "",
        ...page.linkCards.map((link) => link.url),
        ...page.internalLinks,
    ];
    if (urls.some((url) => /bookfunnel\.com/i.test(url))) {
        errors.push(`${file}: Velvet Fracture pages cannot include a BookFunnel link.`);
    }
    if (urls.some((url) => /booksprout\.co/i.test(url))) {
        errors.push(`${file}: Velvet Fracture pages cannot include a BookSprout link.`);
    }
    if (urls.some((url) => url.includes("/blog/ryan-kane-series-reading-order"))) {
        errors.push(`${file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (page.reviewLink?.url !== FRACTURED_GROUND_REVIEW_URL) {
        errors.push(`${file}: review_link must be the untracked FRACTURED GROUND review URL.`);
    }
    const prose = [
        page.title,
        page.metaDescription,
        page.h1,
        page.intro,
        page.localAngle.label,
        page.localAngle.description,
        page.huntedHook.text,
        page.cta.text,
        ...page.ownBooks.flatMap((book) => [book.kicker, book.hook, book.blurb, book.cta, book.alt]),
        ...page.secondaryLinks.map((link) => link.text),
        ...page.linkCards.map((link) => link.text),
        page.reviewLink?.text ?? "",
    ].join("\n");
    errors.push(...velvetFractureProseErrors(file, prose));
    errors.push(...sharedCampaignErrors(file, urls));
    return errors;
}

function velvetFracturePostErrors(post: BlogPost): string[] {
    const errors: string[] = [];
    if (!isVelvetFractureTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) {
        errors.push(`${post.file}: cta.url must be the Digital Ascent Amazon link with utm_medium=blog and utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}.`);
    }
    if (post.wordCount > 500) {
        errors.push(`${post.file}: Velvet Fracture posts must be 280–500 words (has ${post.wordCount}).`);
    }
    const linkBlob = [post.cta.url, ...post.internalLinks.map((link) => link.url), post.body].join("\n");
    if (/bookfunnel\.com/i.test(linkBlob)) {
        errors.push(`${post.file}: Velvet Fracture posts cannot include a BookFunnel link.`);
    }
    if (/booksprout\.co/i.test(linkBlob)) {
        errors.push(`${post.file}: Velvet Fracture posts cannot include a BookSprout link.`);
    }
    if (linkBlob.includes("/blog/ryan-kane-series-reading-order")) {
        errors.push(`${post.file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (!post.body.includes("](/thriller-picks/velvet-fracture-ryan-kane/)")) {
        errors.push(`${post.file}: body must link to /thriller-picks/velvet-fracture-ryan-kane/.`);
    }
    if (!post.body.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY.")) {
        errors.push(`${post.file}: keep the approved HUNTED CTA line.`);
    }
    const huntedLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9V75G1M[^\s)"']*/gi) ?? []),
    ];
    for (const url of huntedLinks) {
        if (!isHuntedRetailUrl(url)) continue;
        if (!isVelvetFractureTrackedUrl(url, HUNTED_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: HUNTED links must use the Amazon product URL with utm_medium=blog and utm_campaign=${VELVET_FRACTURE_UTM_CAMPAIGN}.`);
        }
    }
    const prose = [
        proseWithoutLinks(post.body),
        post.title,
        post.metaDescription,
        post.hook,
        post.cta.text,
        ...post.social.xThread,
        ...post.social.carousel,
        post.social.shortFormHook,
        ...post.internalLinks.map((link) => link.text),
    ].join("\n");
    errors.push(...velvetFractureProseErrors(post.file, prose));
    const bodyAmazon = post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
    errors.push(...sharedCampaignErrors(post.file, [post.cta.url, ...post.internalLinks.map((link) => link.url), ...bodyAmazon]));
    return errors;
}

function velvetFractureProseErrors(file: string, prose: string): string[] {
    const errors: string[] = [];
    if (/coming soon/i.test(prose) || /content prep only/i.test(prose) || /draft preview/i.test(prose) || /not published/i.test(prose)) {
        errors.push(`${file}: Velvet Fracture pages cannot include draft or coming-soon notes.`);
    }
    if (/links block/i.test(prose)) {
        errors.push(`${file}: the links block is a reference list, not page content.`);
    }
    if (/\bbook\s*(one|1)\b/i.test(prose)) {
        errors.push(`${file}: HUNTED is The Ryan Kane Series Prequel, never Book One.`);
    }
    if (/patricia|neary|b0hs59g6mb/i.test(prose)) {
        errors.push(`${file}: Velvet Fracture pages promote only Digital Ascent, HUNTED, and FRACTURED GROUND.`);
    }
    if (/\b(grok|nazarick|netherfiend|swytch)\b/i.test(prose) || /\bAI\b/.test(prose) || /\bbot\b/i.test(prose)) {
        errors.push(`${file}: Velvet Fracture pages cannot mention Grok, bot, AI, Nazarick, Netherfiend, or Swytch.`);
    }
    return errors;
}

const CHRISTMAS_ARC_COVERS: Record<string, string> = {
    "digital ascent": "/christmas-arc/digital_ascent_600.jpg",
    hunted: "/christmas-arc/hunted_600.jpg",
    "fractured ground": "/christmas-arc/fractured_ground_600.jpg",
};

const CHRISTMAS_ARC_DISCLOSURE =
    "Reviews are optional, and nothing is offered in return. If you received a free review copy, please say so in your review.";

function christmasArcCoverFor(title: string): string | undefined {
    const key = title.trim().toLowerCase();
    return CHRISTMAS_ARC_COVERS[key];
}

function christmasArcLandingErrors(page: LandingPage): string[] {
    const errors: string[] = [];
    const file = page.file;
    const ascent = page.ownBooks.find((book) => /digital ascent/i.test(book.title));
    const hunted = page.ownBooks.find((book) => /^hunted$/i.test(book.title));
    const ground = page.ownBooks.find((book) => /fractured ground/i.test(book.title));
    if (!ascent || !isChristmasArcTrackedUrl(ascent.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
        errors.push(`${file}: Digital Ascent must use the tracked Amazon link (utm_medium=landing, utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}).`);
    }
    if (!hunted || !isChristmasArcTrackedUrl(hunted.url, HUNTED_AMAZON_URL, "landing")) {
        errors.push(`${file}: HUNTED on a Christmas ARC page must use https://www.amazon.com/dp/B0H9V75G1M with the Christmas ARC UTMs, not BookFunnel.`);
    }
    if (hunted && hunted.cover !== CHRISTMAS_ARC_COVERS.hunted) {
        errors.push(`${file}: HUNTED must use ${CHRISTMAS_ARC_COVERS.hunted}.`);
    }
    if (hunted && !`${hunted.kicker} ${hunted.alt} ${hunted.blurb}`.includes("The Ryan Kane Series Prequel")) {
        errors.push(`${file}: HUNTED must be called "The Ryan Kane Series Prequel".`);
    }
    if (!ground || !isChristmasArcTrackedUrl(ground.url, FRACTURED_GROUND_KINDLE_URL, "landing")) {
        errors.push(`${file}: FRACTURED GROUND must use the Kindle link with the Christmas ARC UTMs.`);
    }
    for (const book of page.ownBooks) {
        const expected = christmasArcCoverFor(book.title);
        if (expected && book.cover !== expected) {
            errors.push(`${file}: ${book.title} must use ${expected}.`);
        }
    }
    const groundCard = ground ? `${ground.kicker} ${ground.hook} ${ground.blurb} ${ground.cta} ${ground.alt}` : "";
    if (/\bbook\s*(one|two|three|[123])\b/i.test(groundCard)) {
        errors.push(`${file}: FRACTURED GROUND copy cannot include a book number.`);
    }
    const urls = [
        page.cta.url,
        page.cta.urlTracked ?? "",
        ...page.secondaryLinks.map((link) => link.url),
        ...page.ownBooks.map((book) => book.url),
        page.reviewLink?.url ?? "",
        ...page.linkCards.map((link) => link.url),
        ...page.internalLinks,
    ];
    if (urls.some((url) => /bookfunnel\.com/i.test(url))) {
        errors.push(`${file}: Christmas ARC pages cannot include a BookFunnel link.`);
    }
    if (!page.secondaryLinks.some((link) => isUntrackedDigitalAscentUrl(link.url))) {
        errors.push(`${file}: Christmas ARC pages must include the untracked Digital Ascent BookSprout ARC link.`);
    }
    if (urls.some((url) => /booksprout\.co/i.test(url) && !isUntrackedDigitalAscentUrl(url))) {
        errors.push(`${file}: BookSprout links must stay untracked.`);
    }
    if (urls.some((url) => url.includes("/blog/ryan-kane-series-reading-order"))) {
        errors.push(`${file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (page.reviewLink?.url !== FRACTURED_GROUND_REVIEW_URL) {
        errors.push(`${file}: review_link must be the untracked FRACTURED GROUND review URL.`);
    }
    if (page.ogImage !== "/christmas-arc/og_1200x630.jpg") {
        errors.push(`${file}: og_image must be /christmas-arc/og_1200x630.jpg.`);
    }
    if (page.headerArt !== "/christmas-arc/hero_christmas_arc_1200x500.jpg") {
        errors.push(`${file}: header_art must be /christmas-arc/hero_christmas_arc_1200x500.jpg.`);
    }
    const prose = [
        page.title,
        page.metaDescription,
        page.h1,
        page.intro,
        page.localAngle.label,
        page.localAngle.description,
        page.huntedHook.text,
        page.cta.text,
        ...page.ownBooks.flatMap((book) => [book.kicker, book.hook, book.blurb, book.cta, book.alt]),
        ...page.secondaryLinks.map((link) => link.text),
        ...page.linkCards.map((link) => link.text),
        page.reviewLink?.text ?? "",
    ].join("\n");
    errors.push(...christmasArcProseErrors(file, prose));
    errors.push(...sharedCampaignErrors(file, urls));
    return errors;
}

function christmasArcPostErrors(post: BlogPost): string[] {
    const errors: string[] = [];
    if (!isChristmasArcTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) {
        errors.push(`${post.file}: cta.url must be the Digital Ascent Amazon link with utm_medium=blog and utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}.`);
    }
    if (post.wordCount > 500) {
        errors.push(`${post.file}: Christmas ARC posts must be 280–500 words (has ${post.wordCount}).`);
    }
    const linkBlob = [post.cta.url, ...post.internalLinks.map((link) => link.url), post.body].join("\n");
    if (/bookfunnel\.com/i.test(linkBlob)) {
        errors.push(`${post.file}: Christmas ARC posts cannot include a BookFunnel link.`);
    }
    if (!post.body.includes(DIGITAL_ASCENT_ARC_URL) || !post.internalLinks.some((link) => isUntrackedDigitalAscentUrl(link.url))) {
        errors.push(`${post.file}: Christmas ARC posts must include the untracked Digital Ascent BookSprout ARC link.`);
    }
    const booksproutLinks = [
        ...post.internalLinks.map((link) => link.url).filter((url) => /booksprout\.co/i.test(url)),
        ...(post.body.match(/https?:\/\/booksprout\.co\/[^\s)"']+/gi) ?? []),
    ];
    if (booksproutLinks.some((url) => !isUntrackedDigitalAscentUrl(url))) {
        errors.push(`${post.file}: BookSprout links must stay untracked.`);
    }
    if (linkBlob.includes("/blog/ryan-kane-series-reading-order")) {
        errors.push(`${post.file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (!post.body.includes("](/thriller-picks/digital-ascent-christmas-arc/)")) {
        errors.push(`${post.file}: body must link to /thriller-picks/digital-ascent-christmas-arc/.`);
    }
    if (!post.body.includes("Want your free copy? Like, subscribe, share, and message us FREE COPY.")) {
        errors.push(`${post.file}: keep the approved HUNTED CTA line.`);
    }
    if (!post.body.includes(CHRISTMAS_ARC_DISCLOSURE) || !/Leave an Honest Review/.test(post.body)) {
        errors.push(`${post.file}: keep the ARC review disclosure note and the Leave an Honest Review label.`);
    }
    if (post.ogImage !== "/christmas-arc/og_1200x630.jpg") {
        errors.push(`${post.file}: og_image must be /christmas-arc/og_1200x630.jpg.`);
    }
    const huntedLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9V75G1M[^\s)"']*/gi) ?? []),
    ];
    for (const url of huntedLinks) {
        if (!isHuntedRetailUrl(url)) continue;
        if (!isChristmasArcTrackedUrl(url, HUNTED_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: HUNTED links must use the Amazon product URL with utm_medium=blog and utm_campaign=${CHRISTMAS_ARC_UTM_CAMPAIGN}.`);
        }
    }
    const prose = [
        proseWithoutLinks(post.body),
        post.title,
        post.metaDescription,
        post.hook,
        post.cta.text,
        ...post.social.xThread,
        ...post.social.carousel,
        post.social.shortFormHook,
        ...post.internalLinks.map((link) => link.text),
    ].join("\n");
    errors.push(...christmasArcProseErrors(post.file, prose));
    const bodyAmazon = post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
    errors.push(...sharedCampaignErrors(post.file, [post.cta.url, ...post.internalLinks.map((link) => link.url), ...bodyAmazon]));
    return errors;
}

const TEAM_VS_CHOOSE_SIDE = "](/team-ryan-vs-team-skull/)";
const TEAM_VS_FREE_COPY = "Want your free copy? Like, subscribe, share, and message us FREE COPY.";

function teamVsPostErrors(post: BlogPost): string[] {
    const errors: string[] = [];
    if (post.cta.text !== "Choose your side" || post.cta.url !== "/team-ryan-vs-team-skull/") {
        errors.push(`${post.file}: cta must be "Choose your side" linking to /team-ryan-vs-team-skull/.`);
    }
    if (post.wordCount < 500 || post.wordCount > 800) {
        errors.push(`${post.file}: Team Ryan vs Team Skull posts must be 500–800 words (has ${post.wordCount}).`);
    }
    const chooseCount = post.body.split(TEAM_VS_CHOOSE_SIDE).length - 1;
    if (chooseCount < 2) {
        errors.push(`${post.file}: repeat the Choose your side link at the top and the bottom.`);
    }
    const linkBlob = [post.cta.url, ...post.internalLinks.map((link) => link.url), post.body].join("\n");
    if (/bookfunnel\.com/i.test(linkBlob)) {
        errors.push(`${post.file}: Team Ryan vs Team Skull posts cannot include a BookFunnel link.`);
    }
    if (/booksprout\.co/i.test(linkBlob)) {
        errors.push(`${post.file}: Team Ryan vs Team Skull posts cannot include a BookSprout link.`);
    }
    if (linkBlob.includes("/blog/ryan-kane-series-reading-order")) {
        errors.push(`${post.file}: do not link /blog/ryan-kane-series-reading-order/.`);
    }
    if (!post.body.includes(TEAM_VS_CHOOSE_SIDE)) {
        errors.push(`${post.file}: body must link to /team-ryan-vs-team-skull/.`);
    }
    if (!post.body.includes(TEAM_VS_FREE_COPY)) {
        errors.push(`${post.file}: keep the approved HUNTED CTA line.`);
    }
    if (post.ogImage !== "/team-ryan-vs-skull/og.jpg") {
        errors.push(`${post.file}: og_image must be /team-ryan-vs-skull/og.jpg.`);
    }
    const huntedLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9V75G1M[^\s)"']*/gi) ?? []),
    ];
    for (const url of huntedLinks) {
        if (!isHuntedRetailUrl(url)) continue;
        if (!isTeamVsTrackedUrl(url, HUNTED_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: HUNTED links must use the Amazon product URL with utm_medium=blog and utm_campaign=${TEAM_VS_UTM_CAMPAIGN}.`);
        }
    }
    const groundLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9SXX81F[^\s)"']*/gi) ?? []),
    ];
    for (const url of groundLinks) {
        if (bareUrl(url) !== FRACTURED_GROUND_KINDLE_URL) continue;
        if (!isTeamVsTrackedUrl(url, FRACTURED_GROUND_KINDLE_URL, "blog")) {
            errors.push(`${post.file}: FRACTURED GROUND links must use the Amazon product URL with utm_medium=blog and utm_campaign=${TEAM_VS_UTM_CAMPAIGN}.`);
        }
    }
    const ascentLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0HVLDBPVS[^\s)"']*/gi) ?? []),
    ];
    for (const url of ascentLinks) {
        if (!isDigitalAscentRetailUrl(url)) continue;
        if (!isTeamVsTrackedUrl(url, DIGITAL_ASCENT_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: Digital Ascent links must use the Amazon product URL with utm_medium=blog and utm_campaign=${TEAM_VS_UTM_CAMPAIGN}.`);
        }
    }
    for (const review of [HUNTED_REVIEW_URL, FRACTURED_GROUND_REVIEW_URL, DIGITAL_ASCENT_REVIEW_URL]) {
        if (!post.body.includes(review)) {
            errors.push(`${post.file}: include the untracked Leave an Honest Review link ${review}.`);
        }
    }
    if (!/Leave an Honest Review/.test(post.body)) {
        errors.push(`${post.file}: keep the Leave an Honest Review label.`);
    }
    const prose = [
        proseWithoutLinks(post.body),
        post.title,
        post.metaDescription,
        post.hook,
        post.cta.text,
        ...post.social.xThread,
        ...post.social.carousel,
        post.social.shortFormHook,
        ...post.internalLinks.map((link) => link.text),
    ].join("\n");
    errors.push(...teamVsProseErrors(post.file, prose));
    const bodyAmazon = post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
    errors.push(...sharedCampaignErrors(post.file, [post.cta.url, ...post.internalLinks.map((link) => link.url), ...bodyAmazon]));
    return errors;
}

function teamVsProseErrors(file: string, prose: string): string[] {
    const errors: string[] = [];
    if (/coming soon/i.test(prose) || /content prep only/i.test(prose) || /draft preview/i.test(prose) || /not published/i.test(prose)) {
        errors.push(`${file}: Team Ryan vs Team Skull pages cannot include draft or coming-soon notes.`);
    }
    if (/\bbook\s*(one|1)\b/i.test(prose)) {
        errors.push(`${file}: HUNTED is The Ryan Kane Series Prequel, never Book One.`);
    }
    if (/\bfree\s+download\b/i.test(prose)) {
        errors.push(`${file}: Team Ryan vs Team Skull pages cannot offer a free download.`);
    }
    if (/\b(veteran|military|afghanistan|kandahar)\b/i.test(prose) || /\bVA\b/.test(prose)) {
        errors.push(`${file}: Team Ryan vs Team Skull pages cannot mention veteran, military, VA, Afghanistan, or Kandahar.`);
    }
    if (/dana fischer|\bFBI\b|fake[- ]medic/i.test(prose)) {
        errors.push(`${file}: Team Ryan vs Team Skull pages cannot include the banned spoilers.`);
    }
    if (/\b(grok|nazarick|netherfiend|swytch|agency)\b/i.test(prose) || /\bAI\b/.test(prose) || /\bbot\b/i.test(prose)) {
        errors.push(`${file}: Team Ryan vs Team Skull pages cannot mention Grok, bot, AI, Nazarick, Netherfiend, Swytch, or agency.`);
    }
    if (/instagram|reddit|i['’]m in/i.test(prose)) {
        errors.push(`${file}: Team Ryan vs Team Skull pages cannot mention Instagram, Reddit, or I'M IN.`);
    }
    if (!/out now/i.test(prose)) {
        errors.push(`${file}: Digital Ascent must be described as out now.`);
    }
    if (!/The Ryan Kane Series Prequel/.test(prose)) {
        errors.push(`${file}: HUNTED must be called "The Ryan Kane Series Prequel".`);
    }
    if (!/\bClaire\b/.test(prose) || !/\bSofia\b/.test(prose) || !/\bTony\b/.test(prose)) {
        errors.push(`${file}: name Claire, Sofia and Tony, with no traits.`);
    }
    return errors;
}

function christmasArcProseErrors(file: string, prose: string): string[] {
    const errors: string[] = [];
    if (/coming soon/i.test(prose) || /content prep only/i.test(prose) || /draft preview/i.test(prose) || /not published/i.test(prose)) {
        errors.push(`${file}: Christmas ARC pages cannot include draft or coming-soon notes.`);
    }
    if (/links block/i.test(prose)) {
        errors.push(`${file}: the links block is a reference list, not page content.`);
    }
    if (/\bbook\s*(one|1)\b/i.test(prose)) {
        errors.push(`${file}: HUNTED is The Ryan Kane Series Prequel, never Book One.`);
    }
    if (/patricia|neary|b0hs59g6mb/i.test(prose)) {
        errors.push(`${file}: Christmas ARC pages promote only Digital Ascent, HUNTED, and FRACTURED GROUND.`);
    }
    if (/\b(grok|nazarick|netherfiend|swytch|agency)\b/i.test(prose) || /\bAI\b/.test(prose) || /\bbot\b/i.test(prose)) {
        errors.push(`${file}: Christmas ARC pages cannot mention Grok, bot, AI, Nazarick, Netherfiend, Swytch, or agency.`);
    }
    if (/\bfree\s+download\b/i.test(prose)) {
        errors.push(`${file}: Christmas ARC pages cannot offer a free download.`);
    }
    if (/[\u2013\u2014]/.test(prose)) {
        errors.push(`${file}: Christmas ARC pages cannot include em or en dashes.`);
    }
    if (!/out now/i.test(prose)) {
        errors.push(`${file}: Digital Ascent must be described as out now.`);
    }
    return errors;
}

function winterProseErrors(file: string, prose: string): string[] {
    const errors: string[] = [];
    const readable = prose.replace(/Free reads on AJ Ghost/g, "");
    if (/\bfree\s+copy\b/i.test(readable) || /\bfree\s+download\b/i.test(readable) || /\bfree\s+copy\b/i.test(prose)) {
        errors.push(`${file}: winter pages cannot offer a free copy or a free download.`);
    }
    if (/coming soon/i.test(prose) || /content prep only/i.test(prose) || /draft preview/i.test(prose) || /not published/i.test(prose)) {
        errors.push(`${file}: winter pages cannot include draft or coming-soon notes.`);
    }
    if (/links block/i.test(prose)) {
        errors.push(`${file}: the links block is a reference list, not page content.`);
    }
    if (/\bbook\s*(one|1)\b/i.test(prose)) {
        errors.push(`${file}: HUNTED is The Ryan Kane Series Prequel, never Book One.`);
    }
    if (/patricia|neary|b0hs59g6mb/i.test(prose)) {
        errors.push(`${file}: winter pages promote only Digital Ascent, HUNTED, and FRACTURED GROUND.`);
    }
    return errors;
}

function proseWithoutLinks(text: string): string {
    return text.replace(/!\[[^\]]*]\([^)]*\)/g, " ").replace(/\[[^\]]*]\([^)]*\)/g, " ");
}

/** Amazon launch pages sell Digital Ascent. They do not replace the BookFunnel rule on older promos. */
function retailLaunchLandingErrors(page: LandingPage): string[] {
    const errors: string[] = [];
    const file = page.file;
    const ascent = page.ownBooks.find((book) => /digital ascent/i.test(book.title));
    const hunted = page.ownBooks.find((book) => /^hunted$/i.test(book.title));
    const ground = page.ownBooks.find((book) => /fractured ground/i.test(book.title));
    if (!ascent || !isLaunchTrackedUrl(ascent.url, DIGITAL_ASCENT_AMAZON_URL, "landing")) {
        errors.push(`${file}: Digital Ascent must use the tracked Amazon link (utm_medium=landing, utm_campaign dec15_da_launch or dec14_18_swaps).`);
    }
    if (!hunted || !isLaunchTrackedUrl(hunted.url, HUNTED_AMAZON_URL, "landing")) {
        errors.push(`${file}: HUNTED on an Amazon launch page must use https://www.amazon.com/dp/B0H9V75G1M with the launch UTMs, not BookFunnel.`);
    }
    if (hunted && hunted.cover !== "/haunted-cover.jpg") {
        errors.push(`${file}: HUNTED must use /haunted-cover.jpg.`);
    }
    if (hunted && !`${hunted.kicker} ${hunted.alt} ${hunted.blurb}`.includes("The Ryan Kane Series Prequel")) {
        errors.push(`${file}: HUNTED must be called "The Ryan Kane Series Prequel".`);
    }
    if (!ground || !isLaunchTrackedUrl(ground.url, FRACTURED_GROUND_KINDLE_URL, "landing")) {
        errors.push(`${file}: FRACTURED GROUND must use the Kindle link with the launch UTMs.`);
    }
    const groundCard = ground ? `${ground.kicker} ${ground.hook} ${ground.blurb} ${ground.cta} ${ground.alt}` : "";
    if (/\bbook\s*(one|two|three|[123])\b/i.test(groundCard)) {
        errors.push(`${file}: FRACTURED GROUND copy cannot include a book number.`);
    }
    const urls = [
        page.cta.url,
        page.cta.urlTracked ?? "",
        ...page.secondaryLinks.map((link) => link.url),
        ...page.ownBooks.map((book) => book.url),
        page.reviewLink?.url ?? "",
        ...page.linkCards.map((link) => link.url),
        ...page.internalLinks,
    ];
    if (urls.some((url) => url.toLowerCase().includes("bookfunnel.com"))) {
        errors.push(`${file}: Amazon launch pages cannot include a BookFunnel link.`);
    }
    if (urls.some((url) => url.toLowerCase().includes("booksprout.co"))) {
        errors.push(`${file}: Amazon launch pages cannot include a BookSprout link.`);
    }
    const prose = [
        page.title,
        page.metaDescription,
        page.h1,
        page.intro,
        page.localAngle.label,
        page.localAngle.description,
        page.huntedHook.text,
        page.cta.text,
        ...page.ownBooks.flatMap((book) => [book.kicker, book.hook, book.blurb, book.cta, book.alt]),
        ...page.secondaryLinks.map((link) => link.text),
        ...page.linkCards.map((link) => link.text),
        page.reviewLink?.text ?? "",
    ].join("\n");
    if (/\bfree\b/i.test(prose)) {
        errors.push(`${file}: Amazon launch pages cannot use the word "free".`);
    }
    if (page.reviewLink && page.reviewLink.url !== DIGITAL_ASCENT_REVIEW_URL) {
        errors.push(`${file}: review_link must be the untracked Digital Ascent Amazon review URL.`);
    }
    errors.push(...sharedCampaignErrors(file, urls));
    return errors;
}

function retailLaunchPostErrors(post: BlogPost): string[] {
    const errors: string[] = [];
    if (!isLaunchTrackedUrl(post.cta.url, DIGITAL_ASCENT_AMAZON_URL, "blog")) {
        errors.push(`${post.file}: cta.url must be the Digital Ascent Amazon link with utm_medium=blog and utm_campaign set to dec15_da_launch or dec14_18_swaps.`);
    }
    if (post.wordCount < 350 || post.wordCount > 500) {
        errors.push(`${post.file}: Amazon launch posts must be 350–500 words (has ${post.wordCount}).`);
    }
    const linkBlob = [post.cta.url, ...post.internalLinks.map((link) => link.url)].join("\n");
    if (/bookfunnel\.com/i.test(post.body) || /bookfunnel\.com/i.test(linkBlob)) {
        errors.push(`${post.file}: Amazon launch posts cannot include a BookFunnel link.`);
    }
    const prose = [
        proseWithoutLinks(post.body),
        post.title,
        post.metaDescription,
        post.hook,
        post.cta.text,
        ...post.social.xThread,
        ...post.social.carousel,
        post.social.shortFormHook,
        ...post.internalLinks.map((link) => link.text),
    ].join("\n");
    if (/\bfree\b/i.test(prose)) {
        errors.push(`${post.file}: Amazon launch posts cannot use the word "free".`);
    }
    const huntedLinks = [
        ...post.internalLinks.map((link) => link.url),
        ...(post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/dp\/B0H9V75G1M[^\s)"']*/gi) ?? []),
    ];
    for (const url of huntedLinks) {
        if (!isHuntedRetailUrl(url)) continue;
        if (!isLaunchTrackedUrl(url, HUNTED_AMAZON_URL, "blog")) {
            errors.push(`${post.file}: HUNTED links must use the Amazon product URL with utm_medium=blog and utm_campaign set to dec15_da_launch or dec14_18_swaps.`);
        }
    }
    const bodyAmazon = post.body.match(/https?:\/\/(?:www\.)?amazon\.com\/[^\s)"']+/gi) ?? [];
    errors.push(...sharedCampaignErrors(post.file, [post.cta.url, ...post.internalLinks.map((link) => link.url), ...bodyAmazon]));
    return errors;
}

function sharedCampaignErrors(file: string, urls: string[]): string[] {
    const campaigns = new Set<string>();
    for (const url of urls) {
        if (!url.includes("utm_campaign")) continue;
        try {
            const campaign = new URL(url).searchParams.get("utm_campaign");
            if (campaign) campaigns.add(campaign);
        } catch {
            // Relative site paths are not campaign links.
        }
    }
    if (campaigns.size > 1) {
        return [`${file}: Amazon buy links must share one utm_campaign.`];
    }
    return [];
}

function stripUrl(url: string): string {
    return url.replace(/[),.;]+$/, "").split("?")[0].replace(/\/$/, "");
}

/** BookSprout ARC with no query string. A tracked URL is not a blog CTA. */
function isUntrackedDigitalAscentUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        if (parsed.search || parsed.hash) return false;
        return bareUrl(url) === bareUrl(DIGITAL_ASCENT_ARC_URL);
    } catch {
        return false;
    }
}

/** Series lines already published on earlier pages. Winter pages may repeat them; the rest of the copy is still compared. */
const SERIES_CANON_SHINGLES = new Set(
    [
        "Ryan Kane is living out of his car in Phoenix. He falls asleep under a tree and wakes up outside the car, with seven hours gone, calls placed from his own phone, and a plain white card he has never seen before.",
        "Skull gives Ryan a job, a home, and a promise. The concern about Ryan's memory starts to sound like control.",
        "An honest review on Amazon, even one line, helps other readers decide if it is for them.",
        "If you have read FRACTURED GROUND, an honest review on Amazon, even one line, helps other readers decide if it is for them.",
        "Already read FRACTURED GROUND? An honest review on Amazon, even one line, helps other readers decide if it is for them.",
        "Digital Ascent is Ryan Kane Book Three, and it is out now",
        "Start with Digital Ascent, Ryan Kane Book Three, which is out now on Amazon as an ebook and a paperback. The cover says it is based on a true story. Whose truth? HUNTED is The Ryan Kane Series Prequel, and FRACTURED GROUND continues the series.",
        "Digital Ascent is Ryan Kane Book Three, and it is out now on Amazon as an ebook and a paperback. The cover says it is based on a true story. Whose truth?",
    ].flatMap((passage) => shingles(passage)),
);

function trackShingles(errors: string[], seen: Map<string, string>, text: string, file: string, label: string, skipCanon = false) {
    const local = new Set<string>();
    for (const shingle of shingles(text)) {
        if (skipCanon && SERIES_CANON_SHINGLES.has(shingle)) continue;
        if (local.has(shingle)) continue;
        local.add(shingle);
        const owner = seen.get(shingle);
        if (owner && owner !== file) {
            errors.push(`${file}: ${label} repeats a 10-word sequence also used in ${owner}. Rewrite it so this page is not a template swap.`);
            return;
        }
        seen.set(shingle, file);
    }
}

function remember(errors: string[], seen: Set<string>, label: string, value: string) {
    const key = value.trim().toLowerCase();
    if (!key) return;
    if (seen.has(key)) errors.push(`${label} duplicates another page: "${value.trim()}".`);
    seen.add(key);
}

function checkLength(errors: string[], label: string, value: string, min: number, max: number) {
    const length = value.trim().length;
    if (length < min || length > max) errors.push(`${label} must be ${min}–${max} characters (has ${length}).`);
}

function listFiles(dir: string, extension: string): string[] {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((name) => name.endsWith(extension) && !name.startsWith(".")).map((name) => path.join(dir, name)).sort();
}

function walk(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walk(full));
        else out.push(full);
    }
    return out;
}

function isPresent<T>(value: T | null): value is T {
    return value != null;
}
