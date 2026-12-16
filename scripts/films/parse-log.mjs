// Pure functions that turn plan/LOG.md (a Markdown table kept for humans) into
// the JSON the /films page reads. No file or network access here, so it is easy to test.

const PLATFORMS = { TikTok: "tiktok", Reels: "reels", Shorts: "shorts" };

// "**3,285**（约 19h）" -> 3285. Cells mix a number with notes; the number always comes first.
export function firstInt(cell) {
  const match = /(\d[\d,]*)/.exec(cell ?? "");
  return match ? Number(match[1].replace(/,/g, "")) : null;
}

// "11/13 约 12:50" -> "2026-11-13". The log starts in October 2026 and writes no year,
// so a month earlier than the first row's month means the year rolled over.
export function parseDate(cell, firstMonth, startYear = 2026) {
  const match = /^(\d{1,2})\/(\d{1,2})/.exec(cell.trim());
  if (!match) return null;
  const month = Number(match[1]);
  const year = month < firstMonth ? startYear + 1 : startYear;
  return `${year}-${String(month).padStart(2, "0")}-${match[2].padStart(2, "0")}`;
}

// One object per post (a film on one platform)
export function parseRows(markdown) {
  const rows = [];
  let firstMonth = null;
  for (const line of markdown.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const platform = PLATFORMS[cells[1]];
    // Skips the header, the divider and the tables in the weekly reviews
    if (cells.length < 12 || !platform) continue;
    if (firstMonth === null) firstMonth = Number(/^(\d{1,2})\//.exec(cells[0])?.[1] ?? 10);
    const date = parseDate(cells[0], firstMonth);
    if (!date) continue;

    const content = cells[2];
    const slugTag = /^`([a-z0-9-]+)`/.exec(content);
    // The title is the text before the first bracket: "标题（风格，时长…）"
    const title = content.replace(/^`[a-z0-9-]+`\s*/, "").split(/[（(]/)[0].trim();
    const url = /\((https?:\/\/[^)\s]+)\)/.exec(cells[3])?.[1] ?? null;
    // Plays are read twice (about 24h and 72h); the later read can be empty, so take the larger
    const plays = Math.max(firstInt(cells[4]) ?? 0, firstInt(cells[10]) ?? 0);

    rows.push({ date, platform, title, slug: slugTag?.[1] ?? null, url, plays, likes: firstInt(cells[6]) ?? 0, comments: firstInt(cells[7]) ?? 0 });
  }
  return rows;
}

// Groups posts into films and adds totals. `map` is film-map.json; `meta` gives
// each folder's { title, style, poster } read from disk by the caller.
export function buildStats(rows, map = {}, meta = {}, generatedAt = new Date().toISOString()) {
  const films = new Map();
  const warnings = [];

  for (const row of rows) {
    const mapped = map[row.title] ?? {};
    const slug = row.slug ?? mapped.slug ?? null;
    const key = slug ?? row.title;
    if (!films.has(key)) {
      const info = slug ? meta[slug] ?? {} : {};
      if (!row.slug && !map[row.title]) warnings.push(`No film folder mapped for "${row.title}"`);
      if (slug && !meta[slug]) warnings.push(`Film folder "${slug}" not found or has no post.md`);
      films.set(key, {
        slug,
        title: mapped.title ?? info.title ?? null,
        style: info.style ?? null,
        series: mapped.series ?? null,
        poster: info.poster ?? null,
        date: row.date,
        plays: { tiktok: 0, reels: 0, shorts: 0 },
        links: {},
        likes: 0,
        comments: 0,
      });
    }
    const film = films.get(key);
    film.plays[row.platform] += row.plays;
    if (row.url && !film.links[row.platform]) film.links[row.platform] = row.url;
    film.likes += row.likes;
    film.comments += row.comments;
    if (row.date < film.date) film.date = row.date;
  }

  const byPlatform = { tiktok: 0, reels: 0, shorts: 0 };
  const list = [...films.values()].map((film, i) => {
    const entries = Object.entries(film.plays);
    entries.forEach(([p, n]) => (byPlatform[p] += n));
    const [bestPlatform, bestPlays] = entries.reduce((a, b) => (b[1] > a[1] ? b : a));
    return { ...film, number: i + 1, total: entries.reduce((sum, [, n]) => sum + n, 0), best: { platform: bestPlatform, plays: bestPlays } };
  });

  // A film nobody can name in English is counted in the totals but not shown
  const shown = list.filter((f) => f.title);
  return {
    generatedAt,
    totals: {
      plays: byPlatform.tiktok + byPlatform.reels + byPlatform.shorts,
      films: list.length,
      posts: rows.length,
      byPlatform,
    },
    films: shown.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.number - a.number)),
    warnings,
  };
}

// Refuses a new snapshot that looks like a misread, so the site never shows a wrong number.
// Returns a list of reasons; empty means the snapshot is safe to publish.
export function checkAgainstPrevious(next, prev) {
  const problems = [];
  if (next.totals.posts === 0) problems.push("No posts were parsed from the log");
  if (!prev) return problems;
  // YouTube sometimes revises a count down by a few plays, so allow a small dip
  if (next.totals.plays < prev.totals.plays * 0.98) {
    problems.push(`Total plays fell from ${prev.totals.plays} to ${next.totals.plays}`);
  }
  if (next.totals.plays > prev.totals.plays * 50 && prev.totals.plays > 1000) {
    problems.push(`Total plays jumped from ${prev.totals.plays} to ${next.totals.plays}`);
  }
  if (next.totals.films < prev.totals.films) {
    problems.push(`Film count fell from ${prev.totals.films} to ${next.totals.films}`);
  }
  return problems;
}
