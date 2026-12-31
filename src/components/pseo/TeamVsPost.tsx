import { Children, isValidElement, type AnchorHTMLAttributes, type HTMLAttributes, type ImgHTMLAttributes, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import { vsDisplay, vsLabel, vsReading } from "@/app/team-ryan-vs-team-skull/fonts";
import { postJsonLd } from "@/lib/content/schema";
import type { BlogPost } from "@/lib/content/types";
import {
    RYAN_FIGHTER_ALT,
    SKULL_FIGHTER_ALT,
    TEAM_VS_ASSET,
    TEAM_VS_BLOG_SLUG,
    TEAM_VS_HERO_ALT,
    TEAM_VS_OG_PATH,
    TEAM_VS_PATH,
} from "@/lib/team-vs/constants";
import "@/app/team-ryan-vs-team-skull/team-vs.css";

function buttonClassFor(href: string): string | null {
    if (href === TEAM_VS_PATH) return "team-vs-btn ryan";
    if (href.includes("review/create-review")) return "team-vs-link";
    if (href.includes("amazon.com/dp/")) return "team-vs-btn ryan";
    return null;
}

function Anchor(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
    const href = props.href ?? "";
    const buttonClass = buttonClassFor(href);
    if (href.startsWith("/")) {
        return <Link href={href} className={buttonClass ?? "team-vs-link"}>{props.children}</Link>;
    }
    return <a {...props} className={buttonClass ?? "team-vs-link"} target="_blank" rel="noopener noreferrer" />;
}

function soleLink(children: ReactNode): ReactElement<{ href?: string; children?: ReactNode }> | null {
    const items = Children.toArray(children).filter((item) => item !== " " && item !== "\n");
    if (items.length !== 1 || !isValidElement<{ href?: string; children?: ReactNode }>(items[0])) return null;
    return items[0];
}

const teamVsMdx = {
    a: Anchor,
    h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className={`${vsDisplay.className} mt-11 border-t border-[rgba(212,168,39,0.28)] pt-6 text-[28px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#fdf8e8] sm:text-[34px]`} />
    ),
    h3: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h3 {...props} className={`${vsDisplay.className} mt-8 text-[24px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#e6c04e] sm:text-[28px]`} />
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => {
        const link = soleLink(props.children);
        const href = link?.props.href ?? "";
        const buttonClass = href ? buttonClassFor(href) : null;
        if (link && buttonClass === "team-vs-btn ryan") {
            const internal = href.startsWith("/");
            return (
                <p className="mt-4">
                    {internal ? (
                        <Link className={buttonClass} href={href}>{link.props.children}</Link>
                    ) : (
                        <a className={buttonClass} href={href} target="_blank" rel="noopener noreferrer">{link.props.children}</a>
                    )}
                </p>
            );
        }
        if (link && buttonClass === "team-vs-link") {
            return (
                <p className="mt-3">
                    <a className="team-vs-link" href={href} target="_blank" rel="noopener noreferrer">{link.props.children}</a>
                </p>
            );
        }
        return <p {...props} className={`${vsReading.className} mt-4 text-[17px] leading-[1.7] text-[#f9edc4] sm:text-[19px]`} />;
    },
    strong: (props: HTMLAttributes<HTMLElement>) => (
        <strong {...props} className="font-bold text-[#fdf8e8]" />
    ),
    em: (props: HTMLAttributes<HTMLElement>) => (
        <em {...props} className="text-[#e6c04e]" />
    ),
    img: (props: ImgHTMLAttributes<HTMLImageElement>) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...props} alt={props.alt ?? ""} className="mt-4 h-auto w-[180px] border border-[rgba(212,168,39,0.35)] shadow-[0_6px_24px_rgba(0,0,0,0.6)]" />
    ),
};

export const TEAM_VS_POST_SLUG = TEAM_VS_BLOG_SLUG;
export const TEAM_VS_POST_H1 = "Skull Trained Ryan. Now Choose Your Side";

export async function TeamVsPost({ post }: { post: BlogPost }) {
    return (
        <PageShell currentPath={post.route} tone="teamvs">
            <JsonLd data={postJsonLd(post)} />
            <div className={`${vsDisplay.variable} ${vsReading.variable} ${vsLabel.variable}`}>
                <picture className="team-vs-blog-hero">
                    <source media="(max-width: 767px)" srcSet={`${TEAM_VS_ASSET}/vs-hero-mobile.jpg`} />
                    <source type="image/webp" srcSet={`${TEAM_VS_ASSET}/vs-hero.webp`} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={post.ogImage ? `${TEAM_VS_ASSET}/vs-hero.jpg` : TEAM_VS_OG_PATH}
                        alt={TEAM_VS_HERO_ALT}
                        width={1600}
                        height={900}
                        className="block h-auto w-full border-b border-[rgba(212,168,39,0.28)]"
                    />
                </picture>
                <article className={`${vsReading.className} mx-auto w-full max-w-[760px] px-6 pb-8`}>
                    <div className="pt-6">
                        <Breadcrumbs
                            items={[
                                { label: "Home", href: "/" },
                                { label: "Blog", href: "/blog/" },
                                { label: TEAM_VS_POST_H1 },
                            ]}
                        />
                    </div>
                    <p className={`${vsLabel.className} mt-2 text-[11px] uppercase tracking-[0.22em] text-[#e6c04e]`}>The Ryan Kane Series</p>
                    <h1 className={`${vsDisplay.className} mb-[18px] mt-2 text-[40px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#fdf8e8] sm:text-[54px]`}>{TEAM_VS_POST_H1}</h1>
                    <p className="mt-4">
                        <Link className="team-vs-btn ryan" href={TEAM_VS_PATH}>Choose your side</Link>
                    </p>
                    <div className="team-vs-blog-portraits" aria-label="Ryan Kane and Skull">
                        <figure>
                            <picture>
                                <source type="image/webp" srcSet={`${TEAM_VS_ASSET}/ryan.webp`} />
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`${TEAM_VS_ASSET}/ryan.png`} alt={RYAN_FIGHTER_ALT} width={640} height={640} />
                            </picture>
                            <figcaption className={`${vsLabel.className} mt-2 text-center text-[11px] uppercase tracking-[0.18em] text-[#e6c04e]`}>#TeamRyan</figcaption>
                        </figure>
                        <div className={`${vsDisplay.className} team-vs-blog-vs`} aria-hidden="true">VS</div>
                        <figure>
                            <picture>
                                <source type="image/webp" srcSet={`${TEAM_VS_ASSET}/skull.webp`} />
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={`${TEAM_VS_ASSET}/skull.png`} alt={SKULL_FIGHTER_ALT} width={640} height={640} />
                            </picture>
                            <figcaption className={`${vsLabel.className} mt-2 text-center text-[11px] uppercase tracking-[0.18em] text-[#f0d889]`}>#TeamSkull</figcaption>
                        </figure>
                    </div>
                    <MDXRemote source={post.body} components={teamVsMdx} />
                </article>
            </div>
        </PageShell>
    );
}
