import { describe, expect, it } from "vitest";
import { buildStats, checkAgainstPrevious, firstInt, parseRows } from "./parse-log.mjs";

const HEADER = "| 发布日期 | 平台 | 内容 | 链接 | 24h 播放 | 平均观看 / 完播率 | 赞 | 评论 | 分享 | 涨粉 | 72h 播放 | 备注 |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n";
const LOG =
  HEADER +
  "| 11/13 约 12:50 | TikTok | 微软 Outlook 宕机（Lemo 火柴人讲解，43.2 s） | [770](https://www.tiktok.com/@haoli.ai/video/770) | **3,285**（约 19h） | **14.5 s / 7.5%** | 43 | 1 | 4 | +2 | 3,387（约 91h） | 读内容列表：9,999 播放 |\n" +
  "| 11/13 约 12:53 | Reels | 微软 Outlook 宕机 | [Dfs](https://www.instagram.com/haoli.ai/reel/Dfs/) | 123（约 19h） | — | 0 | 1 | 0 | 0 | | |\n" +
  "| 1/2 9:00 | Shorts | `new-year` 新年片（风格） | | 50 | | 2 | 0 | | | | |\n" +
  "\n## 复盘\n\n| 周 | 结论 |\n|---|---|\n| 1 | TikTok 好 |\n";

describe("firstInt", () => {
  it("reads the number before the notes and ignores bold and commas", () => {
    expect(firstInt("**3,285**（约 19h）")).toBe(3285);
    expect(firstInt("—")).toBeNull();
  });
});

describe("parseRows", () => {
  const rows = parseRows(LOG);

  it("keeps post rows only, not the header or the review tables", () => {
    expect(rows.map((r) => r.platform)).toEqual(["tiktok", "reels", "shorts"]);
  });

  it("takes the larger of the two play reads and never a number from the notes", () => {
    expect(rows[0].plays).toBe(3387);
    expect(rows[1].plays).toBe(123);
  });

  it("strips the bracketed details from the title and reads the link", () => {
    expect(rows[0].title).toBe("微软 Outlook 宕机");
    expect(rows[0].url).toBe("https://www.tiktok.com/@haoli.ai/video/770");
  });

  it("reads a folder name written in backticks and rolls the year over in January", () => {
    expect(rows[2]).toMatchObject({ slug: "new-year", title: "新年片", date: "2027-01-02" });
  });
});

describe("buildStats", () => {
  const map = { "微软 Outlook 宕机": { slug: "outlook-outage" } };
  const meta = { "outlook-outage": { title: "What killed Outlook?", style: "Stick-figure Explainer", poster: "/films/outlook-outage.jpg" } };
  const stats = buildStats(parseRows(LOG), map, meta, "2026-12-16T00:00:00.000Z");

  it("adds a film's platforms together and totals everything", () => {
    expect(stats.totals).toEqual({ plays: 3560, films: 2, posts: 3, byPlatform: { tiktok: 3387, reels: 123, shorts: 50 } });
    expect(stats.films[0]).toMatchObject({ slug: "outlook-outage", total: 3510, best: { platform: "tiktok", plays: 3387 } });
  });

  it("counts a film it cannot name but does not show it, and says so", () => {
    expect(stats.films.map((f) => f.slug)).toEqual(["outlook-outage"]);
    expect(stats.warnings).toEqual(['Film folder "new-year" not found or has no post.md']);
  });
});

describe("checkAgainstPrevious", () => {
  const snapshot = (plays, films = 10, posts = 30) => ({ totals: { plays, films, posts } });

  it("accepts growth and a small dip", () => {
    expect(checkAgainstPrevious(snapshot(120000), snapshot(100000))).toEqual([]);
    expect(checkAgainstPrevious(snapshot(99500), snapshot(100000))).toEqual([]);
  });

  it("refuses a drop, an impossible jump, fewer films and an empty parse", () => {
    expect(checkAgainstPrevious(snapshot(50000), snapshot(100000))).toHaveLength(1);
    expect(checkAgainstPrevious(snapshot(9000000), snapshot(100000))).toHaveLength(1);
    expect(checkAgainstPrevious(snapshot(100000, 9), snapshot(100000))).toHaveLength(1);
    expect(checkAgainstPrevious(snapshot(0, 0, 0), null)).toHaveLength(1);
  });
});
