"use client";

import { useEffect, useState, type ReactNode } from "react";
import ReleaseCountdown from "@/components/store/ReleaseCountdown";
import { releaseDayLabel } from "@/lib/store/release";

type ReleaseGateProps = {
    releaseDate: string;
    timeZone?: string | null;
    upcoming: ReactNode;
    released: ReactNode;
};

export default function ReleaseGate({ releaseDate, timeZone, upcoming, released }: ReleaseGateProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const target = Date.parse(releaseDate);
        if (!Number.isNaN(target) && target <= Date.now()) setOpen(true);
    }, [releaseDate]);

    if (open) return <>{released}</>;

    return (
        <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-gold-300">{releaseDayLabel(releaseDate, timeZone || undefined)}</p>
            <ReleaseCountdown className="mt-3" releaseDate={releaseDate} onReleased={() => setOpen(true)} />
            <div className="mt-4">{upcoming}</div>
        </div>
    );
}
