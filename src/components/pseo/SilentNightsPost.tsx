import type { AnchorHTMLAttributes, HTMLAttributes, ImgHTMLAttributes } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    SOLSTICE_OG_ALT,
    solsticeButtonClass,
    solsticeCoverClass,
    solsticeDisplay,
    solsticeHeadingClass,
    solsticeReading,
    solsticeRuleClass,
    solsticeTextLinkClass,
} from "@/components/pseo/midnight-solstice";
import { postJsonLd } from "@/lib/content/schema";
import type { BlogPost } from "@/lib/content/types";

function Anchor(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
    const href = props.href ?? "";
    if (href.includes("amazon.com")) {
        return (
            <a {...props} className={solsticeButtonClass} target="_blank" rel="noopener noreferrer" />
        );
    }
    if (href.startsWith("/")) {
        return <Link href={href} className={solsticeTextLinkClass}>{props.children}</Link>;
    }
    return <a {...props} className={solsticeTextLinkClass} target="_blank" rel="noopener noreferrer" />;
}

const solsticeMdx = {
    a: Anchor,
    h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className={`${solsticeRuleClass} ${solsticeHeadingClass}`} />
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => (
        <p {...props} className="mt-4 text-[17px] leading-[1.7] text-[#dce7e4] sm:text-[19px]" />
    ),
    strong: (props: HTMLAttributes<HTMLElement>) => (
        <strong {...props} className="font-bold text-[#f3ece0]" />
    ),
    em: (props: HTMLAttributes<HTMLElement>) => (
        <em {...props} className="text-[#f0d29c]" />
    ),
    img: (props: ImgHTMLAttributes<HTMLImageElement>) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...props} alt={props.alt ?? ""} className={solsticeCoverClass} />
    ),
};

export const SILENT_NIGHTS_POST_SLUG = "silent-nights-darker-secrets-ryan-kane";
export const SILENT_NIGHTS_POST_H1 = "Silent Nights, Darker Secrets: Three Ryan Kane Thrillers";

export async function SilentNightsPost({ post }: { post: BlogPost }) {
    return (
        <PageShell currentPath={post.route} tone="solstice">
            <JsonLd data={postJsonLd(post)} />
            {post.ogImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={post.ogImage}
                    alt={SOLSTICE_OG_ALT}
                    width={1200}
                    height={630}
                    className="block h-auto w-full border-b border-[#26423f]"
                />
            ) : null}
            <article className={`${solsticeReading.className} mx-auto w-full max-w-[760px] px-6 pb-8`}>
                <div className="pt-6">
                    <Breadcrumbs
                        items={[
                            { label: "Home", href: "/" },
                            { label: "Blog", href: "/blog/" },
                            { label: SILENT_NIGHTS_POST_H1 },
                        ]}
                    />
                </div>
                <h1 className={`${solsticeDisplay.className} mb-[18px] mt-2 text-[40px] font-extrabold uppercase leading-[1.05] tracking-[1px] text-[#f3ece0] sm:text-[54px]`}>{SILENT_NIGHTS_POST_H1}</h1>
                <MDXRemote source={post.body} components={solsticeMdx} />
            </article>
        </PageShell>
    );
}
