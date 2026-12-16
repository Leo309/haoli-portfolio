import { describe, expect, it } from "vitest";
import { bets, getFilmStats, logWidth, shortDate, shortPlays, topFilms, topFilmShare, type FilmStats } from "./films";

const film = (title: string, best: number, total = best) =>
  ({ slug: title, title, style: null, series: null, poster: null, date: "2026-12-01", number: 1, plays: { tiktok: best, reels: 0, shorts: 0 }, links: {}, total, best: { platform: "tiktok", plays: best } }) as FilmStats["films"][number];

const stats: FilmStats = {
  generatedAt: "2026-12-16T00:00:00.000Z",
  totals: { plays: 1000, films: 3, posts: 9, byPlatform: { tiktok: 1000, reels: 0, shorts: 0 } },
  films: [film("small", 50), film("big", 870), film("mid", 80)],
};

describe("film helpers", () => {
  it("shortens play counts", () => {
    expect([shortPlays(950), shortPlays(457451), shortPlays(1250000)]).toEqual(["950", "457K", "1.3M"]);
  });

  it("formats a date without shifting the day", () => {
    expect(shortDate("2026-12-09")).toBe("Dec 9");
  });

  it("keeps log bars between 4 and 100 percent", () => {
    expect(logWidth(434057, 434057)).toBe(100);
    expect(logWidth(10548, 434057)).toBeGreaterThan(40);
    expect(logWidth(20, 434057)).toBe(4);
  });

  it("ranks films by their best platform and reports the top film's share", () => {
    expect(topFilms(stats, 2).map((f) => f.title)).toEqual(["big", "mid"]);
    expect(topFilmShare(stats)).toBe(87);
  });

  it("falls back to the bundled snapshot when no remote URL is set", async () => {
    const bundled = await getFilmStats();
    expect(bundled.totals.plays).toBeGreaterThan(0);
    expect(bundled.films.length).toBeGreaterThan(0);
  });

  it("lists bets newest first", () => {
    const dates = bets.map((b) => b.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});
