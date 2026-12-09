"use client";

import { useEffect, useRef, useState } from "react";
import { splitRemaining, type CountdownParts } from "@/lib/store/release";

type ReleaseCountdownProps = {
    releaseDate: string;
    className?: string;
    onReleased?: () => void;
};

function pad(value: number): string {
    return value >= 100 ? String(value) : value.toString().padStart(2, "0");
}

function Digit({ value, label }: { value: string; label: string }) {
    return (
        <div className="rounded-xl border border-gold-400/20 bg-navy-950/80 px-2 py-2 text-center">
            <div className="font-mono text-xl font-semibold tabular-nums text-gold-300 sm:text-2xl">{value}</div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-white/40">{label}</div>
        </div>
    );
}

export default function ReleaseCountdown({ releaseDate, className, onReleased }: ReleaseCountdownProps) {
    const [parts, setParts] = useState<CountdownParts | null>(null);
    const onReleasedRef = useRef(onReleased);
    onReleasedRef.current = onReleased;

    useEffect(() => {
        const target = Date.parse(releaseDate);
        if (Number.isNaN(target)) return;
        const tick = () => {
            const next = splitRemaining(target, Date.now());
            setParts(next);
            if (next.totalMs === 0) onReleasedRef.current?.();
        };
        tick();
        const id = window.setInterval(tick, 1000);
        return () => window.clearInterval(id);
    }, [releaseDate]);

    const label = parts
        ? `${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds`
        : "Release countdown";

    return (
        <div className={className} role="timer" aria-live="off" aria-label={label}>
            <div className="grid grid-cols-4 gap-2">
                <Digit value={parts ? pad(parts.days) : "--"} label="Days" />
                <Digit value={parts ? pad(parts.hours) : "--"} label="Hours" />
                <Digit value={parts ? pad(parts.minutes) : "--"} label="Minutes" />
                <Digit value={parts ? pad(parts.seconds) : "--"} label="Seconds" />
            </div>
        </div>
    );
}
