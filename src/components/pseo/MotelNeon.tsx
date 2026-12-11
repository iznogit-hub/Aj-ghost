import Link from "next/link";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { Rubik, Space_Mono, Vollkorn } from "next/font/google";
import type { BlogPost, OwnBook, Passage } from "@/lib/content/types";
import { readingMinutes } from "@/lib/content/text";

const display = Rubik({ subsets: ["latin"], weight: "800", display: "swap" });
const reading = Vollkorn({ subsets: ["latin"], weight: ["400", "600"], display: "swap" });
const labelFont = Space_Mono({ subsets: ["latin"], weight: "700", display: "swap" });

export const motelNeon = {
    page: "#0c0b11",
    canvas: "#15131c",
    panel: "#1e1b28",
    rule: "#3a3548",
    text: "#f2eff5",
    text2: "#d3cfdb",
    muted: "#928da0",
    accent: "#ff4f9a",
    accentText: "#ff86b8",
    btnText: "#0c0b11",
} as const;

const linkClass = "font-semibold underline decoration-[#ff4f9a]/50 underline-offset-4";
const buttonClass = "mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 py-3 text-center text-sm no-underline md:w-auto";

export function MotelNeonShell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen" style={{ background: motelNeon.page, color: motelNeon.text, fontFamily: reading.style.fontFamily }}>
            <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
                <Link href="/" className="text-lg tracking-wide" style={{ fontFamily: display.style.fontFamily }}>
                    AJ Ghost
                </Link>
                <nav className="flex gap-4 text-[11px] uppercase tracking-[0.18em]" style={{ fontFamily: labelFont.style.fontFamily, color: motelNeon.muted }}>
                    <Link href="/free-reads/">Free reads</Link>
                    <Link href="/blog/">Journal</Link>
                </nav>
            </header>
            <main className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">{children}</main>
            <footer
                className="border-t px-4 py-8 text-center text-[11px] uppercase tracking-[0.16em]"
                style={{ borderColor: motelNeon.rule, color: motelNeon.muted, fontFamily: labelFont.style.fontFamily }}
            >
                AJ Ghost · The Ryan Kane Series
            </footer>
        </div>
    );
}

export function MotelNeonBanner() {
    return (
        <p
            className="mb-6 rounded-2xl border px-4 py-3 text-sm leading-relaxed"
            style={{ borderColor: motelNeon.accent, background: motelNeon.panel, color: motelNeon.accentText }}
            role="status"
        >
            Draft preview. This page is held off the live site. It is not a sent letter, and it has no publish day.
        </p>
    );
}

export function MotelNeonKicker({ children }: { children: ReactNode }) {
    return (
        <p className="text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: labelFont.style.fontFamily, color: motelNeon.accentText }}>
            {children}
        </p>
    );
}

export function MotelNeonTitle({ children }: { children: ReactNode }) {
    return (
        <h1 className="mt-3 text-4xl leading-[1.02] sm:text-6xl" style={{ fontFamily: display.style.fontFamily }}>
            {children}
        </h1>
    );
}

export function MotelNeonHeading({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <h2 id={id} className="text-3xl leading-none tracking-wide sm:text-4xl" style={{ fontFamily: display.style.fontFamily }}>
            {children}
        </h2>
    );
}

export function MotelNeonButton({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass}
            style={{ background: motelNeon.accent, color: motelNeon.btnText, fontFamily: display.style.fontFamily }}
        >
            {children}
        </a>
    );
}

export function MotelBookCard({ book }: { book: OwnBook }) {
    return (
        <article className="flex flex-col gap-5 rounded-3xl border p-4 md:flex-row md:p-5" style={{ background: motelNeon.panel, borderColor: motelNeon.rule }}>
            {book.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={book.cover} alt={book.alt} className="mx-auto h-auto w-36 shrink-0 rounded-md md:mx-0" />
            ) : null}
            <div className="min-w-0 flex-1">
                <MotelNeonKicker>{book.kicker}</MotelNeonKicker>
                <h3 className="mt-2 text-3xl leading-none" style={{ fontFamily: display.style.fontFamily }}>{book.title}</h3>
                {book.hook ? <p className="mt-3 italic" style={{ color: motelNeon.accentText }}>{book.hook}</p> : null}
                <p className="mt-3 text-base leading-7" style={{ color: motelNeon.text2 }}>{book.blurb}</p>
                {book.cta && book.url ? <MotelNeonButton href={book.url}>{book.cta}</MotelNeonButton> : null}
            </div>
        </article>
    );
}

export function MotelPassage({ passage }: { passage: Passage }) {
    return (
        <blockquote className="border-l-4 pl-4" style={{ borderColor: motelNeon.accent }}>
            <p className="whitespace-pre-line text-xl italic leading-snug" style={{ color: motelNeon.text }}>{passage.text}</p>
            {passage.source ? (
                <footer className="mt-2 text-[11px] uppercase tracking-[0.16em]" style={{ fontFamily: labelFont.style.fontFamily, color: motelNeon.muted }}>
                    {passage.source}
                </footer>
            ) : null}
        </blockquote>
    );
}

export function MotelStory({ title, label, body }: { title: string; label: string; body: string }) {
    const paragraphs = body.replace(/\r\n/g, "\n").trim().split(/\n\n+/).filter(Boolean);
    return (
        <div className="mt-6 rounded-3xl border p-4 sm:p-6" style={{ background: motelNeon.canvas, borderColor: motelNeon.rule }}>
            <p className="italic" style={{ color: motelNeon.accentText }}>{label}</p>
            <h3 className="mt-3 text-3xl" style={{ fontFamily: display.style.fontFamily }}>{title}</h3>
            <div className="mt-5 space-y-5 text-[1.05rem] leading-8" style={{ color: motelNeon.text }}>
                {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph.split("\n").join(" ")}</p>
                ))}
            </div>
        </div>
    );
}

function isBookHref(href: string): boolean {
    try {
        const host = new URL(href).hostname.replace(/^www\./, "").toLowerCase();
        return host === "dl.bookfunnel.com" || host === "amazon.com" || host === "booksprout.co";
    } catch {
        return false;
    }
}

function NeonAnchor(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
    const href = props.href ?? "";
    if (isBookHref(href)) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass} style={{ background: motelNeon.accent, color: motelNeon.btnText, fontFamily: display.style.fontFamily }}>
                {props.children}
            </a>
        );
    }
    if (href.startsWith("/")) {
        return (
            <Link href={href} className={linkClass} style={{ color: motelNeon.accentText }}>
                {props.children}
            </Link>
        );
    }
    return <a {...props} className={linkClass} style={{ color: motelNeon.accentText }} target="_blank" rel="noopener noreferrer" />;
}

export const motelNeonMdxComponents = {
    a: NeonAnchor,
    h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className="mt-12 text-3xl leading-none tracking-wide sm:text-4xl" style={{ fontFamily: display.style.fontFamily, color: motelNeon.text }} />
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => (
        <p {...props} className="mt-5 text-[1.05rem] leading-8" style={{ color: motelNeon.text2 }} />
    ),
    ul: (props: HTMLAttributes<HTMLUListElement>) => (
        <ul {...props} className="mt-5 list-disc space-y-3 pl-5" style={{ color: motelNeon.text2 }} />
    ),
    ol: (props: HTMLAttributes<HTMLOListElement>) => (
        <ol {...props} className="mt-5 list-decimal space-y-3 pl-5" style={{ color: motelNeon.text2 }} />
    ),
    blockquote: (props: HTMLAttributes<HTMLQuoteElement>) => (
        <blockquote {...props} className="mt-6 border-l-4 pl-4 text-xl italic leading-snug" style={{ borderColor: motelNeon.accent, color: motelNeon.text }} />
    ),
    strong: (props: HTMLAttributes<HTMLElement>) => <strong {...props} className="font-semibold" style={{ color: motelNeon.text }} />,
    em: (props: HTMLAttributes<HTMLElement>) => <em {...props} style={{ color: motelNeon.accentText }} />,
};

export function MotelNeonPost({ post, held, children }: { post: BlogPost; held: boolean; children: ReactNode }) {
    return (
        <MotelNeonShell>
            {post.headerArt ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={post.headerArt}
                    alt="After Dark header: a neon arrow outside a motel at night, with a key in the foreground."
                    width={1600}
                    height={600}
                    className="mb-6 h-auto w-full rounded-2xl"
                />
            ) : null}
            {held ? <MotelNeonBanner /> : null}
            <p className="text-[11px] uppercase tracking-[0.2em]" style={{ fontFamily: labelFont.style.fontFamily, color: motelNeon.muted }}>
                <Link href="/blog/" style={{ color: motelNeon.accentText }}>Journal</Link>
                <span> · {post.category}</span>
            </p>
            <h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl" style={{ fontFamily: display.style.fontFamily }}>{post.title}</h1>
            <p className="mt-4 text-lg leading-relaxed" style={{ color: motelNeon.text2 }}>{post.hook}</p>
            <p className="mt-4 text-[11px] uppercase tracking-[0.16em]" style={{ fontFamily: labelFont.style.fontFamily, color: motelNeon.muted }}>
                {held ? <span>Draft preview</span> : <time dateTime={post.publishDate}>{post.publishDate}</time>}
                <span> · {post.author} · {readingMinutes(post.wordCount)} min</span>
            </p>
            <article>{children}</article>
        </MotelNeonShell>
    );
}
