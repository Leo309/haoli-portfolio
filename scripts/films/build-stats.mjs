#!/usr/bin/env node
// Builds the snapshot the /films page reads, from the post log and the film folders
// on this machine. Run by the daily stats job after it has filled in plan/LOG.md:
//
//   node scripts/films/build-stats.mjs            (writes src/lib/films-snapshot.json)
//   node scripts/films/build-stats.mjs --check    (parses and prints, writes nothing)
//
// It exits with code 1 and writes nothing when the new numbers look like a misread.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildStats, checkAgainstPrevious, parseRows } from "./parse-log.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");
const LOG = process.env.HAOLI_LOG ?? path.join(os.homedir(), "Projects/claude-prompt-films/plan/LOG.md");
const FILMS_DIR = process.env.HAOLI_FILMS_DIR ?? path.join(os.homedir(), "Projects/haoli-films");
const OUT = path.join(repo, "src/lib/films-snapshot.json");
const POSTERS = path.join(repo, "public/films");
const checkOnly = process.argv.includes("--check");

// Each film folder describes itself in post.md: title on the first line, style in a bullet
function readFilmFolders() {
  const meta = {};
  if (!fs.existsSync(FILMS_DIR)) return meta;
  for (const entry of fs.readdirSync(FILMS_DIR, { withFileTypes: true })) {
    const post = path.join(FILMS_DIR, entry.name, "post.md");
    if (!entry.isDirectory() || entry.name.startsWith("_") || !fs.existsSync(post)) continue;
    const text = fs.readFileSync(post, "utf8");
    const title = /^#[^"\n]*"([^"\n]+)"/.exec(text)?.[1] ?? null;
    // Keep the Latin part only: some styles carry a Chinese name after the English one
    const style = /\*\*Style:\*\*\s*([A-Za-z0-9][A-Za-z0-9 ·&'-]*)/.exec(text)?.[1].trim() ?? null;
    const posterSource = path.join(FILMS_DIR, entry.name, "poster.jpg");
    meta[entry.name] = { title, style, posterSource: fs.existsSync(posterSource) ? posterSource : null };
  }
  return meta;
}

// Posters are 1080x1920 and ~300 KB; the page shows them small, so ship a 720px copy.
// sips ships with macOS, where this script runs.
function copyPoster(slug, source) {
  const target = path.join(POSTERS, `${slug}.jpg`);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(POSTERS, { recursive: true });
    execFileSync("sips", ["-Z", "720", "-s", "format", "jpeg", "-s", "formatOptions", "70", source, "--out", target], { stdio: "ignore" });
  }
  return `/films/${slug}.jpg`;
}

if (!fs.existsSync(LOG)) {
  console.error(`Post log not found at ${LOG}`);
  process.exit(1);
}

const map = JSON.parse(fs.readFileSync(path.join(here, "film-map.json"), "utf8"));
const rows = parseRows(fs.readFileSync(LOG, "utf8"));
const folders = readFilmFolders();

// Only films that appear in the log get a poster copied
const usedSlugs = new Set(rows.map((r) => r.slug ?? map[r.title]?.slug).filter(Boolean));
const meta = {};
for (const slug of usedSlugs) {
  const folder = folders[slug];
  if (!folder) continue;
  meta[slug] = {
    title: folder.title,
    style: folder.style,
    poster: folder.posterSource ? (checkOnly ? `/films/${slug}.jpg` : copyPoster(slug, folder.posterSource)) : null,
  };
}

const next = buildStats(rows, map, meta);
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
const problems = checkAgainstPrevious(next, prev);

next.warnings.forEach((w) => console.warn(`warning: ${w}`));
console.log(`${next.totals.plays.toLocaleString("en-US")} plays · ${next.totals.films} films · ${next.totals.posts} posts`);

if (problems.length > 0) {
  problems.forEach((p) => console.error(`refused: ${p}`));
  console.error("Snapshot not written. Check plan/LOG.md, then run again.");
  process.exit(1);
}
if (!checkOnly) {
  fs.writeFileSync(OUT, JSON.stringify(next, null, 2) + "\n");
  console.log(`Wrote ${path.relative(repo, OUT)}`);
}
