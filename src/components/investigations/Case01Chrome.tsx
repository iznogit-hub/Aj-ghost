import {
    DIGITAL_ASCENT_AMAZON_URL,
    FRACTURED_GROUND_KINDLE_URL,
    HUNTED_AMAZON_URL,
} from "@/lib/books";
import { CASE01_ASSET, CASE01_BLOG_PATH, CASE01_PATH } from "@/lib/investigations/case01";

const books = [
    {
        href: DIGITAL_ASCENT_AMAZON_URL,
        feature: true,
        flag: "Out now",
        src: `${CASE01_ASSET}/img/cover_digital_ascent.jpg`,
        alt: "Digital Ascent book cover",
        title: "Digital Ascent",
        detail: "Ryan Kane Book Three · Out now on Amazon",
        cta: "Get Digital Ascent →",
    },
    {
        href: HUNTED_AMAZON_URL,
        feature: false,
        flag: "",
        src: `${CASE01_ASSET}/img/cover_hunted.jpg`,
        alt: "HUNTED, The Ryan Kane Series Prequel, book cover",
        title: "Hunted",
        detail: "The Ryan Kane Series Prequel",
        cta: "View on Amazon →",
    },
    {
        href: FRACTURED_GROUND_KINDLE_URL,
        feature: false,
        flag: "",
        src: `${CASE01_ASSET}/img/cover_fractured_ground.jpg`,
        alt: "FRACTURED GROUND book cover",
        title: "Fractured Ground",
        detail: "A Ryan Kane novel · Amazon",
        cta: "View on Amazon →",
    },
] as const;

export function CaseBar({ current }: { current: "case" | "blog" }) {
    return (
        <div className="wrap">
            <header className="sitebar">
                <a className="brand" href="/">AJ <span>GHOST</span></a>
                <nav className="sitenav" aria-label="Case pages">
                    <a href={CASE01_PATH} aria-current={current === "case" ? "page" : undefined}>Case 01</a>
                    <a href={CASE01_BLOG_PATH} aria-current={current === "blog" ? "page" : undefined}>Blog</a>
                </nav>
            </header>
        </div>
    );
}

export function SeriesShelf() {
    return (
        <div className="shelf">
            {books.map((book) => (
                <a key={book.href} className={book.feature ? "book feature" : "book"} href={book.href} target="_blank" rel="noopener noreferrer">
                    {book.flag ? <span className="flag">{book.flag}</span> : null}
                    <span className="art"><img src={book.src} alt={book.alt} /></span>
                    <span className="body">
                        <span className="bt">{book.title}</span>
                        <span className="bs">{book.detail}</span>
                        <span className="go">{book.cta}</span>
                    </span>
                </a>
            ))}
        </div>
    );
}

export function CaseFooter({ reset = false }: { reset?: boolean }) {
    return (
        <div className="wrap">
            <footer className="site">
                <p>Play as a guest. No login. Your progress stays in this browser.</p>
                <p>Case files are built from Chapter 1 of HUNTED, The Ryan Kane Series Prequel.</p>
                {reset ? (
                    <div className="reset">
                        <button type="button" className="linkbtn" id="resetBtn">Reset my progress</button>
                    </div>
                ) : null}
            </footer>
        </div>
    );
}
