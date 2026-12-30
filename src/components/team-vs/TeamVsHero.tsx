import { TEAM_VS_ASSET, TEAM_VS_HERO_ALT } from "@/lib/team-vs/constants";

/** Static hero only. The loop gif is 4:3 and lower resolution than the 16:9 stills, so it stays unused to protect LCP. */
export function TeamVsHero() {
    return (
        <picture>
            <source media="(max-width: 767px)" srcSet={`${TEAM_VS_ASSET}/vs-hero-mobile.jpg`} />
            <source type="image/webp" srcSet={`${TEAM_VS_ASSET}/vs-hero.webp`} />
            <img
                src={`${TEAM_VS_ASSET}/vs-hero.jpg`}
                alt={TEAM_VS_HERO_ALT}
                width={1600}
                height={900}
                fetchPriority="high"
            />
        </picture>
    );
}
