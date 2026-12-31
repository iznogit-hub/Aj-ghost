/**
 * Canonical book links.
 * Existing pages keep HUNTED on BookFunnel.
 * Digital Ascent Amazon launch pages may link HUNTED on Amazon instead.
 */
export const HUNTED_BOOKFUNNEL_URL = "https://dl.bookfunnel.com/j4e3jsxfr6";
export const FRACTURED_GROUND_KINDLE_URL = "https://www.amazon.com/dp/B0H9SXX81F";
export const SHE_WAS_NEVER_ALONE_URL = "https://www.amazon.com/dp/B0HP5BB2Q5";
export const THE_DEVOTED_LIE_URL = "https://www.amazon.com/dp/B0HRYLLZFG";
export const THE_ONES_WORTH_KEEPING_URL = "https://www.amazon.com/dp/B0HCH1QPV1";
export const COLD_HARD_MURDER_URL = "https://www.amazon.com/dp/B0DHV4463Q";
export const BROKEN_CITY_URL = "https://www.amazon.com/dp/B0G1X5MYV9";
export const THE_EMPTY_BOAT_URL = "https://www.amazon.com/dp/B0HPMMMFNR";
export const THEIRS_URL = "https://www.amazon.com/dp/B0HNN4MJ6D";
export const STALKER_BOOKFUNNEL_URL = "https://dl.bookfunnel.com/dt9msoegf9";
export const GARDEN_OF_LIES_URL = "https://BookHip.com/LMKTHQV";
export const HOLLOW_TRUST_URL = "https://buy.bookfunnel.com/pml3zyz22h";
export const SHE_WAS_NEVER_ALONE_LONG_URL =
    "https://www.amazon.com/She-Was-Never-Alone-psychological-ebook/dp/B0HP5BB2Q5";
export const THE_DIRECTORS_CUT_URL = "https://www.amazon.com/dp/B0HCM5WDSY";
export const THE_DEADLY_PARTNER_URL = "https://www.amazon.com/dp/B0HQ52Q2T9";
export const ONE_CADETS_REMORSE_URL = "https://www.amazon.com/dp/B0DZY7BCFJ";
export const NINA_KROSS_COLLECTION_URL =
    "https://www.amazon.com/Psychological-Thriller-Collection-Nina-Kross-ebook/dp/B0HS6Y57G4";
export const NINA_KROSS_COLLECTION_CTA =
    "https://www.amazon.com/Psychological-Thriller-Collection-Nina-Kross-ebook/dp/B0HS6Y57G4?ref_=ast_author_dp_rw&th=1&psc=1&dib=eyJ2IjoiMSJ9.DMyvAb_h_C8TVO4tVyT07q5nlya-rehXRX-ONZU7IiRva7JwgQb8dmc-g2W6tFYG.21PJg-Kuxcku8XBjKCKhvlZe6pjvaCmjm-q3RIH70W8&dib_tag=AUTHOR";
export const FRAMED_BY_THE_DEAD_URL = "https://www.amazon.com/dp/B0H7K71FVS";
export const SILENT_NIGHT_PROTOCOL_URL = "https://dl.bookfunnel.com/6p02u18nuf";
export const PHANTOM_ORCHESTRA_URL = "https://buy.bookfunnel.com/2rlreacidw";
export const WOMAN_BEHIND_THE_WALLS_URL = "https://dl.bookfunnel.com/amneue6hks";
export const DIGITAL_ASCENT_ARC_URL =
    "https://booksprout.co/reviewer/review-copy/view/333083/digital-ascent-book-three-in-the-ryan-kane-series";
/** Public Amazon product page for Digital Ascent (ebook and paperback). */
export const DIGITAL_ASCENT_AMAZON_URL = "https://www.amazon.com/dp/B0HVLDBPVS";
/** HUNTED on Amazon. Allowed on Digital Ascent launch pages only, never the retired ASIN. */
export const HUNTED_AMAZON_URL = "https://www.amazon.com/dp/B0H9V75G1M";
export const HUNTED_REVIEW_URL = "https://www.amazon.com/review/create-review?asin=B0H9V75G1M";
export const FRACTURED_GROUND_REVIEW_URL = "https://www.amazon.com/review/create-review?asin=B0H9SXX81F";
export const DIGITAL_ASCENT_REVIEW_URL = "https://www.amazon.com/review/create-review?asin=B0HVLDBPVS";

export const LAUNCH_UTM_SOURCE = "ajghost_site";
export const LAUNCH_UTM_CAMPAIGN = "dec15_da_launch";
/** Dec 14–18 Ryan Kane pages. Same UTM shape as the Dec 15 launch, different campaign. */
export const SWAP_UTM_CAMPAIGN = "dec14_18_swaps";
export const LAUNCH_UTM_CAMPAIGNS = [LAUNCH_UTM_CAMPAIGN, SWAP_UTM_CAMPAIGN] as const;
/** Winter Night Thrillers pages. Same UTM shape, own campaign, own-book Amazon links only. */
export const WINTER_UTM_CAMPAIGN = "winter_snow_own_books";
/** Silent Nights, Darker Secrets pages. Same UTM shape, own campaign, own-book Amazon links only. */
export const SILENT_NIGHTS_UTM_CAMPAIGN = "silent_nights_own_books";
/** Velvet Fracture pages. Same UTM shape, own campaign, own-book Amazon links only. */
export const VELVET_FRACTURE_UTM_CAMPAIGN = "velvet_fracture_own_books";
/** Digital Ascent Christmas ARC pages. Same UTM shape, own campaign, own-book Amazon links only. */
export const CHRISTMAS_ARC_UTM_CAMPAIGN = "da_christmas_arc_dec27";
/** Team Ryan vs Team Skull companion essay. Same UTM shape, own campaign, own-book Amazon links only. */
export const TEAM_VS_UTM_CAMPAIGN = "team_ryan_vs_skull_dec31";
export const DIGITAL_ASCENT_LAUNCH_LANDING_URL =
    "https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=dec15_da_launch";
export const DIGITAL_ASCENT_LAUNCH_BLOG_URL =
    "https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=dec15_da_launch";
export const DIGITAL_ASCENT_SWAP_LANDING_URL =
    "https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=landing&utm_campaign=dec14_18_swaps";
export const DIGITAL_ASCENT_SWAP_BLOG_URL =
    "https://www.amazon.com/dp/B0HVLDBPVS?utm_source=ajghost_site&utm_medium=blog&utm_campaign=dec14_18_swaps";

/** Retired ASIN. Must never appear in content, metadata, or new links. */
export const FORBIDDEN_ASIN = "B0HJS668XN";

const ALLOWED_AMAZON_URLS = new Set([
    DIGITAL_ASCENT_AMAZON_URL,
    FRACTURED_GROUND_KINDLE_URL,
    SHE_WAS_NEVER_ALONE_URL,
    THE_DEVOTED_LIE_URL,
    THE_ONES_WORTH_KEEPING_URL,
    COLD_HARD_MURDER_URL,
    BROKEN_CITY_URL,
    THE_EMPTY_BOAT_URL,
    THEIRS_URL,
    SHE_WAS_NEVER_ALONE_LONG_URL,
    THE_DIRECTORS_CUT_URL,
    THE_DEADLY_PARTNER_URL,
    ONE_CADETS_REMORSE_URL,
    NINA_KROSS_COLLECTION_URL,
    FRAMED_BY_THE_DEAD_URL,
]);

export function bareUrl(url: string): string {
    return url.replace(/[),.;]+$/, "").split("?")[0].replace(/\/$/, "");
}

const ALLOWED_REVIEW_ASINS = new Set(["B0H9V75G1M", "B0H9SXX81F", "B0HVLDBPVS"]);

/** Untracked Amazon review links for HUNTED, FRACTURED GROUND, and Digital Ascent. */
export function isAllowedReviewUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
        if (parsed.protocol !== "https:" || host !== "amazon.com") return false;
        if (parsed.pathname.replace(/\/$/, "") !== "/review/create-review") return false;
        const keys = [...parsed.searchParams.keys()];
        if (keys.length !== 1 || keys[0] !== "asin") return false;
        const asin = (parsed.searchParams.get("asin") || "").toUpperCase();
        if (!asin || asin === FORBIDDEN_ASIN) return false;
        return ALLOWED_REVIEW_ASINS.has(asin);
    } catch {
        return false;
    }
}

export function isAllowedAmazonUrl(url: string): boolean {
    if (url.toUpperCase().includes(FORBIDDEN_ASIN)) return false;
    const bare = bareUrl(url);
    if (bare.toUpperCase().includes(FORBIDDEN_ASIN)) return false;
    if (ALLOWED_AMAZON_URLS.has(bare)) return true;
    return isAllowedReviewUrl(url);
}

export function isAllowedPartnerPickUrl(url: string): boolean {
    if (isAllowedAmazonUrl(url)) return true;
    const bare = bareUrl(url);
    if (bare === bareUrl(STALKER_BOOKFUNNEL_URL)) return true;
    if (bare === bareUrl(HOLLOW_TRUST_URL)) return true;
    if (bare === bareUrl(SILENT_NIGHT_PROTOCOL_URL)) return true;
    if (bare === bareUrl(PHANTOM_ORCHESTRA_URL)) return true;
    if (bare === bareUrl(WOMAN_BEHIND_THE_WALLS_URL)) return true;
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
        const path = parsed.pathname.replace(/\/$/, "").toUpperCase();
        if (host === "bookhip.com" && path === "/LMKTHQV") return true;
    } catch {
        return false;
    }
    return false;
}

export function isDigitalAscentRetailUrl(url: string): boolean {
    return bareUrl(url) === DIGITAL_ASCENT_AMAZON_URL;
}

export function isHuntedRetailUrl(url: string): boolean {
    return bareUrl(url) === HUNTED_AMAZON_URL;
}

/**
 * Amazon product link with only the launch UTMs.
 * Campaign is dec15_da_launch or dec14_18_swaps.
 * Medium is landing or blog. Any other query parameter fails.
 */
export function isLaunchTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog"): boolean {
    if (url.toUpperCase().includes(FORBIDDEN_ASIN)) return false;
    if (bareUrl(url) !== bareUrl(productUrl)) return false;
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== "https:") return false;
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
        if (host !== "amazon.com") return false;
        const keys = [...parsed.searchParams.keys()];
        const expected = ["utm_source", "utm_medium", "utm_campaign"];
        if (keys.length !== expected.length || expected.some((key) => !keys.includes(key))) return false;
        const campaign = parsed.searchParams.get("utm_campaign");
        return (
            parsed.searchParams.get("utm_source") === LAUNCH_UTM_SOURCE &&
            parsed.searchParams.get("utm_medium") === medium &&
            !!campaign &&
            (LAUNCH_UTM_CAMPAIGNS as readonly string[]).includes(campaign)
        );
    } catch {
        return false;
    }
}

/**
 * Amazon product link for the Winter Night Thrillers pages.
 * Campaign is winter_snow_own_books. Medium is landing or blog.
 * Any other query parameter fails. This is not a Dec 15 or Dec 14 launch URL.
 */
export function isWinterTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog"): boolean {
    return isCampaignTrackedUrl(url, productUrl, medium, WINTER_UTM_CAMPAIGN);
}

/**
 * Amazon product link for the Silent Nights, Darker Secrets pages.
 * Campaign is silent_nights_own_books. Medium is landing or blog.
 * Any other query parameter fails.
 */
export function isSilentNightsTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog"): boolean {
    return isCampaignTrackedUrl(url, productUrl, medium, SILENT_NIGHTS_UTM_CAMPAIGN);
}

/**
 * Amazon product link for the Velvet Fracture pages.
 * Campaign is velvet_fracture_own_books. Medium is landing or blog.
 * Any other query parameter fails.
 */
export function isVelvetFractureTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog"): boolean {
    return isCampaignTrackedUrl(url, productUrl, medium, VELVET_FRACTURE_UTM_CAMPAIGN);
}

/**
 * Amazon product link for the Digital Ascent Christmas ARC pages.
 * Campaign is da_christmas_arc_dec27. Medium is landing or blog.
 * Any other query parameter fails.
 */
export function isChristmasArcTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog"): boolean {
    return isCampaignTrackedUrl(url, productUrl, medium, CHRISTMAS_ARC_UTM_CAMPAIGN);
}

/**
 * Amazon product link for the Team Ryan vs Team Skull companion essay.
 * Campaign is team_ryan_vs_skull_dec31. Medium is landing or blog.
 * Any other query parameter fails.
 */
export function isTeamVsTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog"): boolean {
    return isCampaignTrackedUrl(url, productUrl, medium, TEAM_VS_UTM_CAMPAIGN);
}

function isCampaignTrackedUrl(url: string, productUrl: string, medium: "landing" | "blog", campaign: string): boolean {
    if (url.toUpperCase().includes(FORBIDDEN_ASIN)) return false;
    if (bareUrl(url) !== bareUrl(productUrl)) return false;
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== "https:") return false;
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
        if (host !== "amazon.com") return false;
        const keys = [...parsed.searchParams.keys()];
        const expected = ["utm_source", "utm_medium", "utm_campaign"];
        if (keys.length !== expected.length || expected.some((key) => !keys.includes(key))) return false;
        return (
            parsed.searchParams.get("utm_source") === LAUNCH_UTM_SOURCE &&
            parsed.searchParams.get("utm_medium") === medium &&
            parsed.searchParams.get("utm_campaign") === campaign
        );
    } catch {
        return false;
    }
}

/** BookFunnel HUNTED, Amazon HUNTED, Kindle FRACTURED GROUND, the BookSprout ARC, or Amazon Digital Ascent. */
export function isOwnPromoBookUrl(url: string): boolean {
    if (isHuntedUrl(url) || isHuntedRetailUrl(url)) return true;
    if (bareUrl(url) === FRACTURED_GROUND_KINDLE_URL) return true;
    if (isDigitalAscentRetailUrl(url)) return true;
    try {
        const parsed = new URL(url);
        if (parsed.search || parsed.hash) return false;
        return bareUrl(url) === bareUrl(DIGITAL_ASCENT_ARC_URL);
    } catch {
        return false;
    }
}

export function isHuntedUrl(url: string): boolean {
    try {
        const parsed = new URL(url);
        return (
            parsed.protocol === "https:" &&
            parsed.hostname === "dl.bookfunnel.com" &&
            parsed.pathname.replace(/\/$/, "") === "/j4e3jsxfr6"
        );
    } catch {
        return false;
    }
}

export const HUNTED_TITLE = "HUNTED";
export const FRACTURED_GROUND_TITLE = "Fractured Ground";
export const DIGITAL_ASCENT_TITLE = "Digital Ascent";
export const SERIES_NAME = "The Ryan Kane Series";
export const AUTHOR_NAME = "AJ Ghost";
