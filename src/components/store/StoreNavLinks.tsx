"use client";

import { BookOpen, User } from "lucide-react";
import { isStoreNavEnabled } from "@/lib/store/flags";

export default function StoreNavLinks({ placement, onNavigate }: { placement: "desktop" | "mobile"; onNavigate?: () => void }) {
    if (!isStoreNavEnabled()) return null;

    if (placement === "desktop") {
        return (
            <>
                <a href="/store/" className="group flex items-center gap-2 text-white/60 transition duration-300 hover:text-gold-400">
                    <span className="font-medium tracking-wide transition-transform duration-200 group-hover:-translate-y-0.5">Store</span>
                </a>
                <a href="/account/" className="group flex items-center gap-2 text-white/60 transition duration-300 hover:text-gold-400">
                    <span className="font-medium tracking-wide transition-transform duration-200 group-hover:-translate-y-0.5">Account</span>
                </a>
            </>
        );
    }

    return (
        <>
            <a
                href="/store/"
                onClick={onNavigate}
                className="flex items-center gap-4 rounded-lg p-2 text-base font-medium text-white/70 transition hover:bg-gold-400/10 hover:text-gold-400"
            >
                <BookOpen size={18} className="text-gold-400" />
                Store
            </a>
            <a
                href="/account/"
                onClick={onNavigate}
                className="flex items-center gap-4 rounded-lg p-2 text-base font-medium text-white/70 transition hover:bg-gold-400/10 hover:text-gold-400"
            >
                <User size={18} className="text-gold-400" />
                Account
            </a>
        </>
    );
}
