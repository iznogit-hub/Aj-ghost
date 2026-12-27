import type { AnchorHTMLAttributes, HTMLAttributes, ImgHTMLAttributes } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Breadcrumbs } from "@/components/pseo/Breadcrumbs";
import { JsonLd } from "@/components/pseo/JsonLd";
import { PageShell } from "@/components/pseo/PageShell";
import {
    VELVET_HERO_ALT,
    VELVET_HERO_PATH,
    velvetButtonClass,
    velvetCoverClass,
    velvetDisplay,
    velvetHeadingClass,
    velvetLabel,
    velvetReading,
    velvetRuleClass,
    velvetTextLinkClass,
} from "@/components/pseo/velvet-fracture";
import { postJsonLd } from "@/lib/content/schema";
import type { BlogPost } from "@/lib/content/types";

function Anchor(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
    const href = props.href ?? "";
    if (href.includes("amazon.com")) {
        return (
            <a {...props} className={velvetButtonClass} target="_blank" rel="noopener noreferrer" />
        );
    }
    if (href.startsWith("/")) {
        return <Link href={href} className={velvetTextLinkClass}>{props.children}</Link>;
    }
    return <a {...props} className={velvetTextLinkClass} target="_blank" rel="noopener noreferrer" />;
}

const velvetMdx = {
    a: Anchor,
    h2: (props: HTMLAttributes<HTMLHeadingElement>) => (
        <h2 {...props} className={`${velvetRuleClass} ${velvetHeadingClass}`} />
    ),
    p: (props: HTMLAttributes<HTMLParagraphElement>) => (
        <p {...props} className="mt-4 text-[17px] leading-[1.7] text-[#ece3e6] sm:text-[19px]" />
    ),
    strong: (props: HTMLAttributes<HTMLElement>) => (
        <strong {...props} className="font-bold text-[#f7f1ea]" />
    ),
    em: (props: HTMLAttributes<HTMLElement>) => (
        <em {...props} className={`${velvetLabel.className} text-[1.15em] text-[#e2b8c4]`} />
    ),
    img: (props: ImgHTMLAttributes<HTMLImageElement>) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...props} alt={props.alt ?? ""} className={velvetCoverClass} />
    ),
};

export const VELVET_FRACTURE_POST_SLUG = "velvet-fracture-psychological-thrillers-ryan-kane";
export const VELVET_FRACTURE_POST_H1 = "Velvet Fracture: Three Ryan Kane Thrillers";

export async function VelvetFracturePost({ post }: { post: BlogPost }) {
    return (
        <PageShell currentPath={post.route} tone="velvet">
            <JsonLd data={postJsonLd(post)} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={VELVET_HERO_PATH}
                alt={VELVET_HERO_ALT}
                width={1200}
                height={500}
                className="block h-auto w-full border-b border-[#3a1a3c]"
            />
            <article className={`${velvetReading.className} mx-auto w-full max-w-[760px] px-6 pb-8`}>
                <div className="pt-6">
                    <Breadcrumbs
                        items={[
                            { label: "Home", href: "/" },
                            { label: "Blog", href: "/blog/" },
                            { label: VELVET_FRACTURE_POST_H1 },
                        ]}
                    />
                </div>
                <h1 className={`${velvetDisplay.className} mb-[18px] mt-2 text-[42px] font-bold leading-[1.05] tracking-[0.5px] text-[#f7f1ea] sm:text-[58px]`}>{VELVET_FRACTURE_POST_H1}</h1>
                <MDXRemote source={post.body} components={velvetMdx} />
            </article>
        </PageShell>
    );
}
