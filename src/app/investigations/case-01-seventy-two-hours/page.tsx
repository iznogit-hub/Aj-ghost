import type { Metadata } from "next";
import { JsonLd } from "@/components/pseo/JsonLd";
import { CaseBar, CaseFooter, SeriesShelf } from "@/components/investigations/Case01Chrome";
import { Case01Frame } from "@/components/investigations/Case01Frame";
import { Case01Play } from "@/components/investigations/Case01Play";
import { CASE_CLUES } from "@/components/investigations/case01-quest";
import {
    AUTHOR_NAME,
    DIGITAL_ASCENT_AMAZON_URL,
    DIGITAL_ASCENT_TITLE,
    FRACTURED_GROUND_KINDLE_URL,
    FRACTURED_GROUND_TITLE,
    HUNTED_AMAZON_URL,
    HUNTED_TITLE,
    SERIES_NAME,
} from "@/lib/books";
import {
    CASE01_ASSET,
    CASE01_BLOG_PATH,
    CASE01_HERO_ALT,
    CASE01_LANDING_DESCRIPTION,
    CASE01_LANDING_TITLE,
    CASE01_PATH,
} from "@/lib/investigations/case01";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const hero = `${CASE01_ASSET}/img/quest_hero_1920x1080.png`;

export const metadata: Metadata = {
    title: CASE01_LANDING_TITLE,
    description: CASE01_LANDING_DESCRIPTION,
    authors: [{ name: AUTHOR_NAME }],
    alternates: { canonical: CASE01_PATH },
    robots: { index: true, follow: true },
    openGraph: {
        title: CASE01_LANDING_TITLE,
        description: CASE01_LANDING_DESCRIPTION,
        url: CASE01_PATH,
        siteName: AUTHOR_NAME,
        type: "website",
        images: [{ url: hero, width: 1920, height: 1080, alt: CASE01_HERO_ALT }],
    },
    twitter: {
        card: "summary_large_image",
        title: CASE01_LANDING_TITLE,
        description: CASE01_LANDING_DESCRIPTION,
        images: [hero],
    },
};

function bookNode(name: string, description: string, url: string) {
    return {
        "@type": "Book",
        name,
        author: { "@type": "Person", name: AUTHOR_NAME },
        description,
        url,
    };
}

export default function Case01Page() {
    const base = siteUrl();
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": `${base}${CASE01_PATH}#webpage`,
                name: CASE01_LANDING_TITLE,
                description: CASE01_LANDING_DESCRIPTION,
                url: `${base}${CASE01_PATH}`,
                isPartOf: { "@type": "WebSite", name: AUTHOR_NAME, url: `${base}/` },
            },
            bookNode(DIGITAL_ASCENT_TITLE, "Out now on Amazon.", DIGITAL_ASCENT_AMAZON_URL),
            bookNode(HUNTED_TITLE, `${SERIES_NAME} Prequel.`, HUNTED_AMAZON_URL),
            bookNode(FRACTURED_GROUND_TITLE, "A Ryan Kane novel.", FRACTURED_GROUND_KINDLE_URL),
        ],
    };

    return (
        <Case01Frame>
            <JsonLd data={jsonLd} />
            <CaseBar current="case" />
            <Case01Play>
                <main>
                    <section className="hero" id="scene">
                        <div className="wrap hero-grid">
                            <div className="hero-copy">
                                <p className="kicker">AJ Ghost Investigations<span className="sep">/</span>Case 01</p>
                                <h1 className="display">Seventy-<span className="l2">Two Hours</span></h1>
                                <div className="rule" aria-hidden="true"><i className="a" /><i className="b" /></div>
                                <p className="sub">Someone is knocking on the glass. Look closer. Someone else is watching.</p>
                                <p className="note src">Built from Chapter 1 of HUNTED, The Ryan Kane Series Prequel.</p>
                                <div className="hero-actions">
                                    <a className="btn" id="startBtn" href="#clues">Start the investigation <span className="arrow">→</span></a>
                                    <a className="btn secondary" id="viewClues" href="#clues">View clues <span className="cnt" data-count>(0/4)</span></a>
                                </div>
                                <p className="prompt">Tap the glass, the notice, the car and the figure across the lot to collect the clues. Prefer buttons? Every clue is also listed below.</p>
                            </div>

                            <div className="scene" id="sceneBox">
                                <i className="c3" aria-hidden="true" /><i className="c4" aria-hidden="true" />
                                <div className="scene-stage" id="stage">
                                    <picture>
                                        <source media="(max-width:720px)" srcSet={`${CASE01_ASSET}/img/quest_hero_mobile_1080x1350.png`} />
                                        <img id="still" src={hero} width={1920} height={1080} alt={CASE01_HERO_ALT} />
                                    </picture>
                                    <div className="fx" aria-hidden="true" />
                                    <div className="fx grain" aria-hidden="true" />
                                    <div className="hotspots" aria-label="Scene clues">
                                        <button type="button" className="hot h-knock" data-clue="knock" aria-label="Clue 01, the knock: tap the glass"><span className="ring" /><span className="tag">01 · THE KNOCK</span></button>
                                        <button type="button" className="hot h-notice" data-clue="notice" aria-label="Clue 02, the notice: the yellow notice"><span className="ring" /><span className="tag">02 · THE NOTICE</span></button>
                                        <button type="button" className="hot h-car" data-clue="car" aria-label="Clue 03, the car"><span className="ring" /><span className="tag">03 · THE CAR</span></button>
                                        <button type="button" className="hot h-watcher" data-clue="watcher" aria-label="Clue 04, the watcher: the figure by the sedan"><span className="ring" /><span className="tag">04 · THE WATCHER</span></button>
                                        <button type="button" className="hot side h-laptop" data-clue="laptop" aria-label="Side clue, the laptop (optional)"><span className="ring" /><span className="tag">+ SIDE CLUE · LAPTOP</span></button>
                                    </div>
                                    <div className="scene-hud" aria-hidden="true"><span className="rec" /><span>Case 01 · Scene 01</span></div>
                                    <div className="scene-mode" id="sceneMode" aria-hidden="true">Still scene</div>
                                </div>
                            </div>
                        </div>

                        <div className="wrap trail-wrap">
                            <div className="trail" id="trail" aria-live="polite">
                                <div className="head">
                                    <span className="kicker">Evidence trail<span className="sep">/</span>Case 01</span>
                                    <span className="count"><span id="trailN">0</span><small>/4 clues</small></span>
                                </div>
                                <ol id="trailList">
                                    <li data-clue="knock"><span className="evtag">01</span><span className="lbl">The knock</span></li>
                                    <li data-clue="notice"><span className="evtag">02</span><span className="lbl">The notice</span></li>
                                    <li data-clue="car"><span className="evtag">03</span><span className="lbl">The car</span></li>
                                    <li data-clue="watcher"><span className="evtag">04</span><span className="lbl">The watcher</span></li>
                                </ol>
                            </div>
                            <div className="trail-side">
                                <span>Side clue: <b id="sideState">not found</b></span>
                                <span>Trivia gate: <b id="triviaState">closed</b></span>
                                <span>Chapter 1 investigation: <b id="investState">open later</b></span>
                            </div>
                        </div>
                    </section>

                    <section className="block" id="clues">
                        <div className="wrap">
                            <div className="sec-head">
                                <div><p className="kicker">Step 01<span className="sep">/</span>Collect the evidence</p><h2 className="sec">The four clues</h2></div>
                                <p className="lead">Four clues. All of them from Chapter 1 of HUNTED.</p>
                            </div>
                            <div className="clues" id="clueList">
                                {CASE_CLUES.map((clue) => (
                                    <button key={clue.id} type="button" className="clue" data-clue={clue.id} aria-pressed="false">
                                        <span className="tag-hole" />
                                        <span className="no">{clue.no}</span>
                                        <span className="state">Not found</span>
                                        <h3>{clue.title}</h3>
                                        <p>{clue.before}</p>
                                        <span className="hint">Not found · {clue.hint}</span>
                                        <span className="spot" />
                                    </button>
                                ))}
                            </div>
                            <div className="side-row">
                                <button type="button" className="clue side" id="sideCard" data-clue="laptop">
                                    <span className="tag-hole" />
                                    <span className="no">+</span><span className="state side-label" id="sideLabel">Side clue</span>
                                    <h3>The Laptop</h3>
                                    <p id="sideText">Not one of the four case clues. Find it for a look ahead.</p>
                                    <span className="hint" id="sideHint">Optional · tap to find</span>
                                    <a className="side-link" id="sideLink" hidden href={DIGITAL_ASCENT_AMAZON_URL} target="_blank" rel="noopener noreferrer">Digital Ascent on Amazon →</a>
                                </button>
                                <p className="explain">The side clue is optional. It does not count toward 4/4 and is not needed to open the trivia gate. The laptop is not part of Chapter 1.</p>
                            </div>
                        </div>
                    </section>

                    <section className="block" id="trivia">
                        <div className="wrap">
                            <div className="sec-head">
                                <div><p className="kicker">Step 02<span className="sep">/</span>Trivia gate</p><h2 className="sec">Pass the trivia gate</h2></div>
                                <p className="lead">Two questions. Both answers are in the clues you collected.</p>
                            </div>
                            <div className="gate" id="triviaGate">
                                <div className="gate-lock" id="triviaLock">
                                    <svg width="40" height="40" viewBox="0 0 54 54" aria-hidden="true"><rect x="11" y="24" width="32" height="24" rx="3" fill="#8fa3ad" /><path d="M18 24v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#d9e2e6" strokeWidth="4" /></svg>
                                    <div><div className="lk">Gate locked</div><p>Collect all four clues to open the trivia gate. <span className="num" id="triviaLockN">0/4</span></p></div>
                                </div>
                                <div className="trivia-grid" id="triviaGrid" hidden>
                                    <div className="trivia" id="q1">
                                        <p className="kicker">Trivia gate<span className="sep">/</span>Question 01</p>
                                        <p className="q">How many hours does the notice give to move the vehicle?</p>
                                        <p className="help">Pick one answer. The clue is in the notice.</p>
                                        <div className="opts" role="group" aria-label="Question 01 answers">
                                            <button type="button" className="opt" data-q="1" data-v="24"><span className="ltr">A</span>24</button>
                                            <button type="button" className="opt" data-q="1" data-v="48"><span className="ltr">B</span>48</button>
                                            <button type="button" className="opt" data-q="1" data-v="72"><span className="ltr">C</span>72</button>
                                            <button type="button" className="opt" data-q="1" data-v="96"><span className="ltr">D</span>96</button>
                                        </div>
                                        <div className="feedback" id="q1fb" aria-live="polite" />
                                    </div>
                                    <div className="trivia" id="q2">
                                        <p className="kicker">Trivia gate<span className="sep">/</span>Question 02</p>
                                        <p className="q">Who is leaning against a black sedan across the parking lot?</p>
                                        <p className="help">Pick one answer. Look across the parking lot.</p>
                                        <div className="opts" role="group" aria-label="Question 02 answers">
                                            <button type="button" className="opt" data-q="2" data-v="A"><span className="ltr">A</span>A man in a gray suit</button>
                                            <button type="button" className="opt" data-q="2" data-v="B"><span className="ltr">B</span>A locksmith</button>
                                            <button type="button" className="opt" data-q="2" data-v="C"><span className="ltr">C</span>A tow truck driver</button>
                                            <button type="button" className="opt" data-q="2" data-v="D"><span className="ltr">D</span>No one</button>
                                        </div>
                                        <div className="feedback" id="q2fb" aria-live="polite" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="block" id="investigation">
                        <div className="wrap">
                            <div className="sec-head">
                                <div><p className="kicker">Step 03<span className="sep">/</span>Investigation<span className="sep">/</span>Chapter 1</p><h2 className="sec">Put the clues in order</h2></div>
                                <p className="lead">Drag or tap the four clues into the order they happen.</p>
                            </div>
                            <div className="gate" id="investGate">
                                <div className="gate-lock" id="investLock">
                                    <svg width="40" height="40" viewBox="0 0 54 54" aria-hidden="true"><rect x="11" y="24" width="32" height="24" rx="3" fill="#8fa3ad" /><path d="M18 24v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#d9e2e6" strokeWidth="4" /></svg>
                                    <div><div className="lk">Investigation locked</div><p>Pass the trivia gate to open the Chapter 1 investigation.</p></div>
                                </div>
                                <div id="investBody" hidden>
                                    <div className="invest">
                                        <ol className="slots" id="slots" aria-label="Your order" />
                                        <div>
                                            <p className="note" style={{ marginTop: 0 }}>Clues to place</p>
                                            <div className="pool" id="pool" />
                                            <div className="invest-actions">
                                                <button type="button" className="btn small" id="checkOrder">Check the order <span className="arrow">→</span></button>
                                                <button type="button" className="btn secondary small" id="clearOrder">Clear</button>
                                            </div>
                                            <div className="feedback" id="orderFb" aria-live="polite" />
                                        </div>
                                    </div>
                                    <div className="sub-q" id="durQ" hidden>
                                        <div className="trivia two" style={{ maxWidth: 620 }}>
                                            <p className="kicker">Investigation<span className="sep">/</span>Final question</p>
                                            <p className="q">How long has the man in the gray suit been there?</p>
                                            <div className="opts" role="group" aria-label="Final question answers">
                                                <button type="button" className="opt" data-q="3" data-v="hour"><span className="ltr">A</span>An hour</button>
                                                <button type="button" className="opt" data-q="3" data-v="day"><span className="ltr">B</span>A day</button>
                                            </div>
                                            <div className="feedback" id="q3fb" aria-live="polite" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="complete" id="complete" hidden>
                                <span className="stamp">Case closed</span>
                                <p className="kicker">Case 01<span className="sep">/</span>Chapter 1 complete</p>
                                <h3>You found the watcher</h3>
                                <p>You collected all four clues, passed the trivia gate and put Chapter 1 in order. The trail leads on to Digital Ascent, out now on Amazon.</p>
                                <a className="btn" href={DIGITAL_ASCENT_AMAZON_URL} target="_blank" rel="noopener noreferrer">Get Digital Ascent <span className="arrow">→</span></a>
                            </div>
                        </div>
                    </section>

                    <section className="block" id="locked">
                        <div className="wrap">
                            <div className="sec-head"><div><p className="kicker">Step 04<span className="sep">/</span>Next on the trail</p><h2 className="sec">The next chapter</h2></div></div>
                            <section className="locked" aria-disabled="true">
                                <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
                                <div className="eyebrow">Next on the trail</div>
                                <div className="row" style={{ marginTop: 14 }}>
                                    <svg className="padlock" viewBox="0 0 54 54" aria-hidden="true"><rect x="11" y="24" width="32" height="24" rx="3" fill="#d23b3b" /><path d="M18 24v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#f08a8a" strokeWidth="4" /><circle cx="27" cy="35" r="3.5" fill="#04070a" /><rect x="25.5" y="36" width="3" height="7" fill="#04070a" /></svg>
                                    <p className="title">Chapter 2 <span className="dot">·</span> The Encounter <span className="dot">·</span> <span className="lk">Locked</span></p>
                                </div>
                                <p id="lockedLine">The next chapter opens later. Finish the Chapter 1 investigation first.</p>
                                <p className="meta">Clues logged <b id="lockedN">0/4</b> · trivia gate <b id="lockedGate">closed</b></p>
                            </section>
                        </div>
                    </section>

                    <section className="block" id="series">
                        <div className="wrap">
                            <div className="sec-head">
                                <div><p className="kicker">The Ryan Kane Series</p><h2 className="sec">Where the trail leads</h2></div>
                                <p className="lead">Digital Ascent, the third Ryan Kane book, is out now on Amazon.</p>
                            </div>
                            <SeriesShelf />
                            <p className="note" style={{ marginTop: 22 }}>
                                Read the case file on the <a href={CASE01_BLOG_PATH}>Case 01 blog post</a>.
                            </p>
                        </div>
                    </section>
                </main>
                <CaseFooter reset />
                <div className="toast" id="toast" role="status" aria-live="polite">Clue logged</div>
            </Case01Play>
        </Case01Frame>
    );
}
