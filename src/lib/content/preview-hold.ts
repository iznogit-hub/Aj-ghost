/**
 * Pages with status `preview_held` render on Vercel preview builds only.
 * Production never serves them, including after the held timestamp.
 * A real publish has to change the status and replace the held clock.
 * PSEO_PREVIEW_HELD=1 shows them in a local build that is not production.
 */
export const PREVIEW_HELD_STATUS = "preview_held";

/** Not a send time. Kept so a status flip alone still cannot publish. */
export const PREVIEW_HELD_PUBLISH_DATE = "2099-12-31";
export const PREVIEW_HELD_PUBLISH_AT = "2099-12-31T00:00:00Z";

export const OXBLOOD_LANDING_PATH = "/digital-ascent/";
export const OXBLOOD_BLOG_SLUG = "digital-ascent-oxblood-signal";

export function previewHeldVisible(): boolean {
    if (process.env.VERCEL_ENV === "production") return false;
    if (process.env.VERCEL_ENV === "preview") return true;
    return process.env.PSEO_PREVIEW_HELD === "1";
}
