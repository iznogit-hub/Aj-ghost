import { Children, isValidElement, type AnchorHTMLAttributes, type HTMLAttributes, type ImgHTMLAttributes, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    CHRISTMAS_ARC_OG_ALT,
    CHRISTMAS_ARC_OG_PATH,
    christmasArcButtonClass,
    christmasButtonClass,
    christmasCoverClass,
    christmasDisplay,
    christmasHeadingClass,
    christmasReading,
    christmasReviewButtonClass,
    christmasRuleClass,
    christmasTextLinkClass,
} from "@/components/pseo/christmas-arc";
import { postJsonLd } from "@/lib/content/schema";
import type { BlogPost } from "@/lib/content/types";

function buttonClassFor(href: string): string | null {
    if (href.includes("booksprout.co")) return christmasArcButtonClass;
    if (href.includes("review/create-review")) return christmasReviewButtonClass;
    if (href.includes("amazon.com/dp/")) return christmasButtonClass;
    return null;
}

function Anchor(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
    const href = props.href ?? "";
    if (href.startsWith("/")) {
        return <Link href={href} className={christmasTextLinkClass}>{props.children}</Link>;
    }
    return <a {...props} className={christmasTextLinkClass} target="_blank" rel="noopener noreferrer" />;
}

function soleLink(children: ReactNode): ReactElement<{ href?: string; children?: ReactNode }> | null {
    const items = Children.toArray(children).filter((item) => item !== " " && item !== "\n");
    if (items.length !== 1 || !isValidElement<{ href?: string; children?: ReactNode }>(items[0])) return null;
    return items[0];
}

const christmasMdx = {
    a: Anchor,
    h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className={`${christmasRuleClass} ${christmasHeadingClass}`} />
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => {
        const link = soleLink(props.children);
        const href = link?.props.href ?? "";
        const buttonClass = href ? buttonClassFor(href) : null;
        if (link && buttonClass) {
            return (
                <p className="mt-4">
                    <a className={buttonClass} href={href} target="_blank" rel="noopener noreferrer">{link.props.children}</a>
                </p>
            );
        }
        return <p {...props} className="mt-4 text-[17px] leading-[1.7] text-[#efe6d6] sm:text-[19px]" />;
    },
    strong: (props: HTMLAttributes<HTMLElement>) => (
        <strong {...props} className="font-bold text-[#f8f1e3]" />
    ),
    em: (props: HTMLAttributes<HTMLElement>) => (
        <em {...props} className="text-[#f3d38f]" />
    ),
    img: (props: ImgHTMLAttributes<HTMLImageElement>) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...props} alt={props.alt ?? ""} className={christmasCoverClass} />
    ),
};

export const CHRISTMAS_ARC_POST_SLUG = "christmas-arc-digital-ascent-ryan-kane";
export const CHRISTMAS_ARC_POST_H1 = "A Christmas ARC Invitation to Digital Ascent";

export async function ChristmasArcPost({ post }: { post: BlogPost }) {
    return (
        <PageShell currentPath={post.route} tone="hearth">
            <JsonLd data={postJsonLd(post)} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={post.ogImage || CHRISTMAS_ARC_OG_PATH}
                alt={CHRISTMAS_ARC_OG_ALT}
                width={1200}
                height={630}
                className="block h-auto w-full border-b-[3px] border-[#8e1b24]"
            />
            <article className={`${christmasReading.className} mx-auto w-full max-w-[760px] px-6 pb-8`}>
                <div className="pt-6">
                    <Breadcrumbs
                        items={[
                            { label: "Home", href: "/" },
                            { label: "Blog", href: "/blog/" },
                            { label: CHRISTMAS_ARC_POST_H1 },
                        ]}
                    />
                </div>
                <h1 className={`${christmasDisplay.className} mb-[18px] mt-2 text-[40px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#f8f1e3] sm:text-[54px]`}>{CHRISTMAS_ARC_POST_H1}</h1>
                <MDXRemote source={post.body} components={christmasMdx} />
            </article>
        </PageShell>
    );
}
