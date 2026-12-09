import { Suspense } from "react";
import type { Metadata } from "next";
import { StoreDetail } from "@/components/store/StoreScreens";
import { bookBySlug, catalogBooks } from "@/lib/store/catalog";
import { catalogRobots, privateRobots } from "@/lib/store/flags";

export function generateStaticParams() {
    return [...catalogBooks().map((book) => ({ slug: book.slug })), { slug: "demo-direct-sale" }];
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
    const book = bookBySlug(params.slug);
    if (!book || book.sample) {
        return { title: "Book | AJ Ghost", robots: privateRobots() };
    }
    return {
        title: `${book.title} | AJ Ghost`,
        description: book.description,
        robots: catalogRobots(),
    };
}

export default function BookPage({ params }: { params: { slug: string } }) {
    return (
        <Suspense fallback={null}>
            <StoreDetail slug={params.slug} />
        </Suspense>
    );
}
