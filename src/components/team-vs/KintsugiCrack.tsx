export function KintsugiCrack({ vertical = false }: { vertical?: boolean }) {
    if (vertical) {
        return (
            <svg className="team-vs-mid-crack" viewBox="0 0 28 220" aria-hidden="true">
                <path
                    d="M14 0 L12 28 L17 46 L11 78 L16 104 L10 138 L15 168 L12 196 L14 220"
                    fill="none"
                    stroke="#d4a827"
                    strokeWidth="1.4"
                />
                <path
                    d="M12 46 L6 58 M16 104 L23 118 M10 138 L5 152"
                    fill="none"
                    stroke="#f0d889"
                    strokeWidth="1"
                />
            </svg>
        );
    }

    return (
        <svg className="team-vs-crack" viewBox="0 0 640 18" aria-hidden="true">
            <path
                d="M0 10 L86 8 L132 12 L210 7 L268 11 L340 6 L402 12 L470 8 L538 11 L640 9"
                fill="none"
                stroke="#d4a827"
                strokeWidth="1.3"
            />
            <path
                d="M132 12 L148 16 M268 11 L282 3 M402 12 L418 16 M538 11 L552 4"
                fill="none"
                stroke="#f0d889"
                strokeWidth="1"
            />
        </svg>
    );
}
