import { COMMENT_MAX, COMMENT_MIN, NAME_MAX } from "@/lib/team-vs/constants";

const BAD_WORDS = [
    "fuck",
    "shit",
    "bitch",
    "asshole",
    "bastard",
    "cunt",
    "dick",
    "piss",
    "slut",
    "whore",
    "nigger",
    "nigga",
    "faggot",
    "retard",
];

const LINKISH =
    /(https?:\/\/|www\.|ftp:\/\/|\b[a-z0-9-]+\.(com|net|org|io|co|xyz|info|biz|me|app|dev|gg|ly)\b)/i;

export type FilterResult =
    | { ok: true; name: string; body: string }
    | { ok: false; error: string };

export function sanitizeName(raw: unknown): string {
    if (typeof raw !== "string") return "";
    return raw.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
}

export function sanitizeComment(raw: unknown): string {
    if (typeof raw !== "string") return "";
    return raw.replace(/\s+/g, " ").trim();
}

export function containsLink(text: string): boolean {
    return LINKISH.test(text);
}

export function containsProfanity(text: string): boolean {
    const lowered = text.toLowerCase();
    return BAD_WORDS.some((word) => new RegExp(`\\b${word}\\b`, "i").test(lowered));
}

export function filterCommentInput(nameRaw: unknown, bodyRaw: unknown, honeypot: unknown): FilterResult {
    if (typeof honeypot === "string" && honeypot.trim()) {
        return { ok: false, error: "Comment rejected." };
    }
    const name = sanitizeName(nameRaw);
    const body = sanitizeComment(bodyRaw);
    if (body.length < COMMENT_MIN) {
        return { ok: false, error: `Write at least ${COMMENT_MIN} characters.` };
    }
    if (body.length > COMMENT_MAX) {
        return { ok: false, error: `Keep the comment under ${COMMENT_MAX} characters.` };
    }
    if (name.length > NAME_MAX) {
        return { ok: false, error: `Keep the name under ${NAME_MAX} characters.` };
    }
    if (containsLink(name) || containsLink(body)) {
        return { ok: false, error: "Links are not allowed." };
    }
    if (containsProfanity(name) || containsProfanity(body)) {
        return { ok: false, error: "Please keep the comment civil." };
    }
    return { ok: true, name, body };
}
