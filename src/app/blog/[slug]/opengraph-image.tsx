import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getPost, publishedPosts } from "@/lib/content/load";
import { ogCard } from "@/lib/og/card";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "AJ Ghost journal";

export function generateStaticParams() {
    return publishedPosts().map((post) => ({ slug: post.slug }));
}

export default function Image({ params }: { params: { slug: string } }) {
    const post = getPost(params.slug);
    if (post?.ogImage === "/motel-neon/og-1200x630.jpg") {
        const file = path.join(process.cwd(), "public/motel-neon/og-1200x630.jpg");
        const b64 = fs.readFileSync(file).toString("base64");
        return new ImageResponse(
            (
                <div style={{ display: "flex", width: "100%", height: "100%" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" src={`data:image/jpeg;base64,${b64}`} width={1200} height={630} style={{ width: "100%", height: "100%" }} />
                </div>
            ),
            { ...size },
        );
    }
    return new ImageResponse(
        ogCard(post?.category ?? "Journal", post?.title ?? "AJ Ghost", post?.hook ?? "Psychological thrillers"),
        { ...size },
    );
}
