/** Midnight at the start of 15 December 2026 in America/New_York (EST, UTC−5). */
export const DEFAULT_RELEASE_INSTANT = "2026-12-15T05:00:00.000Z";
export const DEFAULT_RELEASE_TIME_ZONE = "America/New_York";

export type CountdownParts = {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
};

export function releaseDayLabel(iso: string, timeZone = DEFAULT_RELEASE_TIME_ZONE): string {
    const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone,
        month: "long",
        day: "numeric",
    }).format(new Date(iso));
    return `Out ${formatted}`;
}

export function splitRemaining(targetMs: number, nowMs: number): CountdownParts {
    const totalMs = Math.max(0, targetMs - nowMs);
    const totalSeconds = Math.floor(totalMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds, totalMs };
}
