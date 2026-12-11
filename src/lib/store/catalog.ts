import catalogJson from "@/data/store-catalog.json";
import { FRACTURED_GROUND_KINDLE_URL, HUNTED_BOOKFUNNEL_URL } from "@/lib/books";
import { DEFAULT_RELEASE_INSTANT, DEFAULT_RELEASE_TIME_ZONE } from "@/lib/store/release";

export type BookOffer = "free" | "amazon" | "retail" | "direct";

export type StoreBook = {
    id: string;
    slug: string;
    title: string;
    series: string;
    seriesLabel: string;
    seriesOrder: number;
    description: string;
    coverUrl: string;
    coverAlt: string;
    coverTitle: string;
    formats: string[];
    badge: string;
    priceCents: number | null;
    currency: string | null;
    active: boolean;
    offer: BookOffer;
    bookfunnelUrl: string | null;
    amazonUrl: string | null;
    retailerUrl: string | null;
    retailerUrlField: string | null;
    releaseDate: string | null;
    releaseTimeZone: string | null;
    actionLabel: string;
    sample: boolean;
};

const OFFERS: BookOffer[] = ["free", "amazon", "retail", "direct"];

function asBook(value: (typeof catalogJson.books)[number]): StoreBook {
    if (!OFFERS.includes(value.offer as BookOffer)) {
        throw new Error(`Unknown offer for ${value.slug}`);
    }
    return {
        ...value,
        offer: value.offer as BookOffer,
        formats: [...value.formats],
    };
}

export const storeBooks: StoreBook[] = catalogJson.books.map(asBook);

const hunted = storeBooks.find((book) => book.slug === "hunted");
const fractured = storeBooks.find((book) => book.slug === "fractured-ground");
const ascent = storeBooks.find((book) => book.slug === "digital-ascent");

if (!hunted || hunted.bookfunnelUrl !== HUNTED_BOOKFUNNEL_URL) {
    throw new Error("HUNTED BookFunnel URL must match src/lib/books.ts");
}
if (!fractured || fractured.amazonUrl !== FRACTURED_GROUND_KINDLE_URL) {
    throw new Error("Fractured Ground Amazon URL must match src/lib/books.ts");
}
if (!ascent || ascent.retailerUrl !== null || ascent.releaseDate !== DEFAULT_RELEASE_INSTANT || ascent.releaseTimeZone !== DEFAULT_RELEASE_TIME_ZONE) {
    throw new Error("Digital Ascent release data does not match 2026-12-15 00:00 America/New_York.");
}

export const DEMO_DIRECT_SALE: StoreBook = {
    id: "demo-direct-sale",
    slug: "demo-direct-sale",
    title: "SAMPLE — Direct sale",
    series: "Preview only",
    seriesLabel: "Not a real book",
    seriesOrder: 99,
    description: "Layout sample for a future book sold on this site. It is not for sale.",
    coverUrl: "",
    coverAlt: "Sample direct sale",
    coverTitle: "Sample",
    formats: [],
    badge: "SAMPLE",
    priceCents: null,
    currency: null,
    active: false,
    offer: "direct",
    bookfunnelUrl: null,
    amazonUrl: null,
    retailerUrl: null,
    retailerUrlField: null,
    releaseDate: null,
    releaseTimeZone: null,
    actionLabel: "Add to cart",
    sample: true,
};

export function catalogBooks(): StoreBook[] {
    return storeBooks.filter((book) => book.active && !book.sample).sort((left, right) => left.seriesOrder - right.seriesOrder);
}

export function bookBySlug(slug: string): StoreBook | undefined {
    if (slug === DEMO_DIRECT_SALE.slug) return DEMO_DIRECT_SALE;
    return storeBooks.find((book) => book.slug === slug);
}

export function mapFirestoreBook(id: string, data: Record<string, unknown>): StoreBook | null {
    const offer = data.offer;
    if (typeof offer !== "string" || !OFFERS.includes(offer as BookOffer)) return null;
    const title = typeof data.title === "string" ? data.title : id;
    const release = data.releaseDate;
    let releaseDate: string | null = null;
    if (release && typeof release === "object" && "toDate" in release && typeof (release as { toDate: () => Date }).toDate === "function") {
        releaseDate = (release as { toDate: () => Date }).toDate().toISOString();
    } else if (typeof release === "string") {
        releaseDate = release;
    }
    const formats = Array.isArray(data.formats) ? data.formats.filter((item): item is string => typeof item === "string") : [];
    return {
        id,
        slug: typeof data.slug === "string" ? data.slug : id,
        title,
        series: typeof data.series === "string" ? data.series : "",
        seriesLabel: typeof data.seriesLabel === "string" ? data.seriesLabel : "",
        seriesOrder: typeof data.seriesOrder === "number" ? data.seriesOrder : 0,
        description: typeof data.description === "string" ? data.description : "",
        coverUrl: typeof data.coverUrl === "string" ? data.coverUrl : "",
        coverAlt: typeof data.coverAlt === "string" ? data.coverAlt : title,
        coverTitle: typeof data.coverTitle === "string" ? data.coverTitle : "",
        formats,
        badge: typeof data.badge === "string" ? data.badge : "",
        priceCents: typeof data.priceCents === "number" ? data.priceCents : null,
        currency: typeof data.currency === "string" ? data.currency : null,
        active: data.active === true,
        offer: offer as BookOffer,
        bookfunnelUrl: typeof data.bookfunnelUrl === "string" ? data.bookfunnelUrl : null,
        amazonUrl: typeof data.amazonUrl === "string" ? data.amazonUrl : null,
        retailerUrl: typeof data.retailerUrl === "string" ? data.retailerUrl : null,
        retailerUrlField: typeof data.retailerUrlField === "string" ? data.retailerUrlField : null,
        releaseDate,
        releaseTimeZone: typeof data.releaseTimeZone === "string" ? data.releaseTimeZone : null,
        actionLabel: typeof data.actionLabel === "string" ? data.actionLabel : "",
        sample: data.sample === true,
    };
}
