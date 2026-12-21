import type { AnchorHTMLAttributes, HTMLAttributes } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    WINTER_OG_ALT,
    winterButtonClass,
    winterDisplay,
    winterHeadingClass,
    winterReading,
    winterRuleClass,
    winterTextLinkClass,
} from "@/components/pseo/winter-snow";
import { postJsonLd } from "@/lib/content/schema";
import type { BlogPost } from "@/lib/content/types";

function Anchor(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
    const href = props.href ?? "";
    if (href.includes("amazon.com")) {
        return (
            <a {...props} className={winterButtonClass} target="_blank" rel="noopener noreferrer" />
        );
    }
    if (href.startsWith("/")) {
        return <Link href={href} className={winterTextLinkClass}>{props.children}</Link>;
    }
    return <a {...props} className={winterTextLinkClass} target="_blank" rel="noopener noreferrer" />;
}

const winterMdx = {
    a: Anchor,
    h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className={`${winterRuleClass} ${winterHeadingClass}`} />
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => (
        <p {...props} className="mt-4 text-[17px] leading-[1.65] text-[#ddd6c8] sm:text-[19px]" />
    ),
    strong: (props: HTMLAttributes<HTMLElement>) => (
        <strong {...props} className="font-bold text-[#f5efe6]" />
    ),
    em: (props: HTMLAttributes<HTMLElement>) => (
        <em {...props} className="text-[#f0d7a8]" />
    ),
    img: (props: HTMLAttributes<HTMLImageElement>) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...props} alt={props.alt ?? ""} className="mt-4 h-auto w-[180px] border border-[#8a7344] shadow-[0_6px_24px_rgba(0,0,0,0.6)]" />
    ),
};

export const WINTER_POST_SLUG = "winter-night-reading-ryan-kane";
export const WINTER_POST_H1 = "Winter Night Reading: Three Ryan Kane Thrillers";

export async function WinterPost({ post }: { post: BlogPost }) {
    return (
        <PageShell currentPath={post.route} tone="winter">
            <JsonLd data={postJsonLd(post)} />
            {post.ogImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={post.ogImage}
                    alt={WINTER_OG_ALT}
                    width={1200}
                    height={675}
                    className="block h-auto w-full border-b border-[#2b3142]"
                />
            ) : null}
            <article className={`${winterReading.className} mx-auto w-full max-w-[760px] px-6 pb-8`}>
                <div className="pt-6">
                    <Breadcrumbs
                        items={[
                            { label: "Home", href: "/" },
                            { label: "Blog", href: "/blog/" },
                            { label: WINTER_POST_H1 },
                        ]}
                    />
                </div>
                <h1 className={`${winterDisplay.className} mb-[18px] mt-2 text-[32px] font-bold leading-[1.15] text-[#f5efe6] sm:text-[42px]`}>{WINTER_POST_H1}</h1>
                <MDXRemote source={post.body} components={winterMdx} />
            </article>
        </PageShell>
    );
}
