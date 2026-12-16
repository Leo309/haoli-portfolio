// Data for the /films page and the home-page films module.
//
// Numbers are automatic: scripts/films/build-stats.mjs turns the channel's post log
// into a JSON snapshot once a day. Words are manual: the bets below are judgment
// calls with Hao's name on them, so they are edited here and reviewed like any copy.
import bundledSnapshot from "./films-snapshot.json";

export type Platform = "tiktok" | "reels" | "shorts";

export interface Film {
  slug: string | null;
  title: string;
  style: string | null;
  series: string | null;
  poster: string | null;
  date: string; // YYYY-MM-DD
  number: number; // order of first posting, 1 = first film
  plays: Record<Platform, number>;
  links: Partial<Record<Platform, string>>;
  total: number;
  best: { platform: Platform; plays: number };
}

export interface FilmStats {
  generatedAt: string;
  totals: { plays: number; films: number; posts: number; byPlatform: Record<Platform, number> };
  films: Film[];
}

export const PLATFORMS: { id: Platform; name: string; handle: string; url: string }[] = [
  { id: "reels", name: "Instagram Reels", handle: "@haoli.ai", url: "https://www.instagram.com/haoli.ai/" },
  { id: "tiktok", name: "TikTok", handle: "@haoli.ai", url: "https://www.tiktok.com/@haoli.ai" },
  { id: "shorts", name: "YouTube Shorts", handle: "@haoliai", url: "https://www.youtube.com/@haoliai" },
];

// Posters on the home-page card, picked by hand: the home page is a business card, so
// it shows a spread of styles rather than whatever happened to ship last.
export const HOME_POSTERS = ["buffett-160b", "fiona-hat", "gta6-99"];

export type Verdict = "Right" | "Wrong" | "Open";

export interface Bet {
  date: string; // YYYY-MM-DD
  verdict: Verdict;
  bet: string;
  change: string;
  result: string;
}

// Newest first. Written by hand after each Sunday review.
export const bets: Bet[] = [
  {
    date: "2026-12-09",
    verdict: "Right",
    bet: "A hit's format can be reused with new content.",
    change: "the next film copied the exact format of the biggest Reel.",
    result: "10,548 plays on Reels. Second best ever, about 5× the film after it.",
  },
  {
    date: "2026-11-26",
    verdict: "Open",
    bet: "Viewers leave at 0:01, so frame 0 decides everything.",
    change: "a large face on frame 0, plus the biggest true number.",
    result: "Still counting. Needs more films on both sides to call it.",
  },
  {
    date: "2026-11-22",
    verdict: "Wrong",
    bet: "Faster narration keeps people watching.",
    change: "blind-tested the voice at several speeds.",
    result: "Every sped-up voice lost. Now: natural pace, fewer words.",
  },
  {
    date: "2026-11-15",
    verdict: "Open",
    bet: "Flat read-outs earn 1 comment per 3,000 plays.",
    change: "every film now ends on a one-word, side-taking question.",
    result: "Still counting. Needs more films on both sides to call it.",
  },
];

function isFilmStats(value: unknown): value is FilmStats {
  const v = value as FilmStats;
  return (
    typeof v?.generatedAt === "string" &&
    typeof v?.totals?.plays === "number" &&
    typeof v?.totals?.byPlatform?.reels === "number" &&
    Array.isArray(v?.films)
  );
}

/**
 * The newest snapshot. When FILMS_STATS_URL is set (the daily job uploads there) it is
 * fetched and cached for an hour; otherwise, or if that fetch fails or returns something
 * unexpected, the snapshot bundled at build time is used, so the page never breaks.
 */
export async function getFilmStats(): Promise<FilmStats> {
  const url = process.env.FILMS_STATS_URL;
  if (url) {
    try {
      const response = await fetch(url, { next: { revalidate: 3600 } });
      const remote: unknown = response.ok ? await response.json() : null;
      // Never show a remote snapshot that is older than the one shipped with the code
      if (isFilmStats(remote) && remote.generatedAt >= bundledSnapshot.generatedAt) return remote;
    } catch {
      // Fall through to the bundled snapshot
    }
  }
  return bundledSnapshot as FilmStats;
}

export const formatPlays = (n: number) => n.toLocaleString("en-US");

// 457451 -> "457K", 501341 -> "501K", 1250000 -> "1.3M"
export function shortPlays(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

// "2026-12-09" -> "Dec 9". Parsed by hand so the server's time zone cannot shift the day.
export function shortDate(iso: string): string {
  const [, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month - 1]} ${day}`;
}

/**
 * Bar width in percent on a log scale. One film has 40× the plays of the next,
 * so a linear bar would leave every other row looking empty.
 */
export function logWidth(plays: number, max: number, floor = 100): number {
  if (plays <= floor || max <= floor) return 4;
  const share = (Math.log(plays) - Math.log(floor)) / (Math.log(max) - Math.log(floor));
  return Math.max(4, Math.round(share * 100));
}

export function topFilms(stats: FilmStats, count = 8): Film[] {
  return [...stats.films].sort((a, b) => b.best.plays - a.best.plays).slice(0, count);
}

// Share of all plays that came from the single biggest film, as a whole percent
export function topFilmShare(stats: FilmStats): number {
  const top = Math.max(0, ...stats.films.map((f) => f.total));
  return stats.totals.plays > 0 ? Math.round((top / stats.totals.plays) * 100) : 0;
}
