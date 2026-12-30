import type { Metadata } from "next";
import { TeamVsAdmin } from "@/components/team-vs/TeamVsAdmin";
import { TEAM_VS_ADMIN_PATH } from "@/lib/team-vs/constants";
import { vsDisplay, vsLabel, vsReading } from "../fonts";
import "../team-vs.css";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
    title: "Team vote comments | AJ Ghost",
    robots: { index: false, follow: false },
    alternates: { canonical: TEAM_VS_ADMIN_PATH },
};

export default function TeamVsAdminPage() {
    return (
        <div className={`team-vs ${vsDisplay.variable} ${vsReading.variable} ${vsLabel.variable}`}>
            <main className="team-vs-wrap" style={{ padding: "2rem 0 3rem" }}>
                <TeamVsAdmin />
            </main>
        </div>
    );
}
