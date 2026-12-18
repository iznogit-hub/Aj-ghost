"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startQuest } from "@/components/investigations/case01-quest";

/** Boots the guest quest after paint. Progress stays in this browser. */
export function Case01Play({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = ref.current;
        if (!root) return;
        return startQuest(root);
    }, []);

    return <div ref={ref}>{children}</div>;
}
