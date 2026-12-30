export const TEAM_VS_PATH = "/team-ryan-vs-team-skull/";
export const TEAM_VS_BLOG_PATH = "/blog/team-ryan-vs-team-skull/";
export const TEAM_VS_BLOG_SLUG = "team-ryan-vs-team-skull";
export const TEAM_VS_ADMIN_PATH = "/team-ryan-vs-team-skull/admin/";
export const TEAM_VS_ASSET = "/team-ryan-vs-skull";
export const TEAM_VS_OG_PATH = `${TEAM_VS_ASSET}/og.jpg`;
export const TEAM_VS_OG_IMAGE = "https://ajghost.com/team-ryan-vs-skull/og.jpg";

export const TEAM_VS_TITLE = "Choose your side: #TeamRyan vs #TeamSkull | AJ Ghost";
export const TEAM_VS_DESCRIPTION =
    "Skull trained Ryan. The promise of salvation was a trap. Now Ryan is the hunter. Pick #TeamRyan or #TeamSkull, then read The Ryan Kane Series.";

export const TEAM_VS_OG_ALT =
    "AJ Ghost fighting-game matchup: Ryan Kane on the left facing Skull in a gray suit on the right, VS in the middle, with #TeamRyan and #TeamSkull";

export const TEAM_VS_HERO_ALT = TEAM_VS_OG_ALT;

export const RYAN_FIGHTER_ALT =
    "Hand-painted close-up portrait of Ryan Kane, rugged, with dark tousled hair, stubble, a wry smirk and a black leather jacket, looking right.";

export const SKULL_FIGHTER_ALT =
    "Hand-painted close-up of the Skull mascot in a gray suit with glowing eyes, looking left.";

export const TEAM_RYAN = "ryan" as const;
export const TEAM_SKULL = "skull" as const;
export type TeamId = typeof TEAM_RYAN | typeof TEAM_SKULL;

export const VISITOR_COOKIE = "aj_team_vs";
export const VISITOR_STORAGE_KEY = "ajghost_team_vs_vid";
export const TEAM_STORAGE_KEY = "ajghost_team_vs_side";

export const NAME_MAX = 40;
export const COMMENT_MIN = 8;
export const COMMENT_MAX = 280;
export const COMMENT_LIST_LIMIT = 50;
export const COMMENT_COOLDOWN_MS = 20_000;
export const COMMENT_HOURLY_CAP = 8;

export const HUNTED_FREE_COPY_CTA =
    "Want your free copy? Like, subscribe, share, and message us FREE COPY.";

export function isTeamId(value: unknown): value is TeamId {
    return value === TEAM_RYAN || value === TEAM_SKULL;
}

export function teamLabel(team: TeamId): string {
    return team === TEAM_RYAN ? "#TeamRyan" : "#TeamSkull";
}
