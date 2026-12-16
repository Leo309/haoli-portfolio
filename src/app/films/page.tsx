import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import FilmLoop from "@/components/FilmLoop";
import { OpenPanelButton } from "@/components/PanelProvider";
import {
  bets,
  formatPlays,
  getFilmStats,
  logWidth,
  PLATFORMS,
  shortDate,
  topFilms,
  topFilmShare,
  type Film,
} from "@/lib/films";

export const metadata: Metadata = {
  title: "haoli.ai Films — every number in print",
  description:
    "Short films drawn and voiced entirely by code, posted to TikTok, Instagram Reels and YouTube Shorts. Play counts are read every morning and printed here.",
  alternates: { canonical: "/films" },
};

// Rebuild at most once an hour so a new morning read shows up without a deploy
export const revalidate = 3600;

// How many posters to show before the "all films" fold
const FIRST_WALL = 10;

const SLUG = "font-slug text-[12px] tracking-[0.06em] uppercase";
const DISPLAY = "font-display uppercase";
const WRAP = "mx-auto max-w-[1392px] px-4 sm:px-6";

const PLATFORM_SHORT = { reels: "Reels", tiktok: "TikTok", shorts: "Shorts" } as const;

function Poster({ film, offset }: { film: Film; offset: boolean }) {
  // Open the film where it did best; fall back to any platform that has a link
  const href = film.links[film.best.platform] ?? Object.values(film.links)[0];
  const body = (
    <>
      <span className={`${SLUG} flex justify-between`}>
        <span className="text-film-lime">№ {film.number}</span>
        <span className="text-film-dim">{shortDate(film.date)}</span>
      </span>
      {film.poster && (
        <Image
          src={film.poster}
          alt=""
          width={720}
          height={1280}
          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
          className="aspect-[9/16] w-full object-cover"
        />
      )}
      <span className={`${DISPLAY} text-[22px] leading-[1.05] sm:text-[26px]`}>{film.title}</span>
      <span className={`${SLUG} text-[11px] leading-[1.7] text-film-dim`}>
        {film.style && <span className="block">{film.style}</span>}
        <span className="text-film-bone">
          {/* Spelled out for screen readers; the three bare numbers are for sighted readers */}
          <span className="sr-only">
            TikTok {formatPlays(film.plays.tiktok)}, Reels {formatPlays(film.plays.reels)}, Shorts {formatPlays(film.plays.shorts)} plays
          </span>
          <span aria-hidden>
            {formatPlays(film.plays.tiktok)} · {formatPlays(film.plays.reels)} · {formatPlays(film.plays.shorts)}
          </span>
        </span>
      </span>
    </>
  );
  // Every other poster sits lower, like frames on a contact sheet
  const className = `flex flex-col gap-2.5 ${offset ? "lg:mt-14" : ""}`;
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} hover:text-film-lime`}>
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}

export default async function FilmsPage() {
  const stats = await getFilmStats();
  const { totals } = stats;
  const withPosters = stats.films.filter((f) => f.poster);
  const ranked = topFilms(stats);
  const maxPlays = ranked[0]?.best.plays ?? 0;
  const share = topFilmShare(stats);
  const firstDate = stats.films.at(-1)?.date;
  const edition = new Date(stats.generatedAt).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    // The channel is run from Phoenix; without this a late-night read prints tomorrow's date
    timeZone: "America/Phoenix",
  });

  return (
    <div className="min-h-screen overflow-hidden bg-film-lime font-serif text-film-ink">
      {/* ---------- Front page: lime ---------- */}
      <div className={WRAP}>
        <div className={`${SLUG} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1`}>
          <Link href="/" className="py-3.5 hover:underline">
            ← haoli.ai
          </Link>
          <span>
            Vol. 1 · No. {totals.films} · {edition}
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="film-blink size-2 rounded-full bg-film-ink" />
            Read {shortDate(stats.generatedAt)}
          </span>
        </div>
        <div className="border-t-4 border-film-ink" />

        <div className="relative">
          <h1 className={`${DISPLAY} text-[27vw] leading-[0.98] whitespace-nowrap min-[1480px]:text-[400px]`}>
            <span className="sr-only">haoli.ai Films: </span>
            {formatPlays(totals.plays)}
            <span className="sr-only"> plays</span>
          </h1>
          {/* The avatar's own background is the page's lime, so "darken" leaves only the cat */}
          <Image
            src="/bruce.jpg"
            alt=""
            width={320}
            height={320}
            priority
            className="film-peek absolute right-[3%] bottom-[7%] w-[19%] mix-blend-darken"
          />
        </div>
        <div className="h-1 border-t-4 border-b border-film-ink" />
        <div className={`${SLUG} flex flex-wrap justify-between gap-x-6 gap-y-1 py-2.5`}>
          <span>Plays across three platforms</span>
          <span>
            {totals.films} films · {totals.posts} posts{firstDate && ` · since ${shortDate(firstDate)}`}
          </span>
          <span>Printed from code, no video models</span>
        </div>
        <div className="border-t border-film-ink" />

        <div className="grid lg:grid-cols-[2fr_1fr_1fr]">
          <section className="flex flex-col gap-7 py-7 sm:flex-row sm:items-start lg:pr-8 lg:pb-9">
            <div className="min-w-0 flex-1">
              <p className={SLUG}>The lead</p>
              <h2 className={`${DISPLAY} mt-2.5 text-[48px] leading-[0.96] sm:text-[clamp(44px,5vw,76px)]`}>
                One prompt in. One film out. Every number in print.
              </h2>
              <p className="mt-5 text-[19px] leading-normal">
                A one-person channel publishes short vertical films drawn and voiced entirely by code. Each morning a
                scheduled agent reads the three platforms and this page reprints itself. Nothing here is rounded up,
                and the misses are logged next to the hits.
              </p>
            </div>
            {/* The page's one moving picture: a few seconds from three films, cut by hand */}
            <figure className="w-[58%] max-w-[230px] shrink-0 self-center sm:w-[200px] sm:-rotate-2 sm:self-start lg:w-[210px]">
              <FilmLoop
                src="/films/hero-loop.mp4"
                poster="/films/hero-loop.jpg"
                className="aspect-[9/16] w-full border-[3px] border-film-ink bg-film-ink object-cover shadow-[8px_8px_0_var(--color-film-ink)]"
              />
              <figcaption className={`${SLUG} mt-4 flex justify-between text-[11px]`}>
                <span>Now playing</span>
                <span>Muted</span>
              </figcaption>
            </figure>
          </section>

          <section className="border-t border-film-ink py-7 lg:border-t-0 lg:border-l lg:px-7 lg:pb-9">
            <h2 className={SLUG}>Platform desk</h2>
            {PLATFORMS.map((platform, i) => {
              const plays = totals.byPlatform[platform.id];
              const percent = totals.plays > 0 ? (plays / totals.plays) * 100 : 0;
              return (
                <a
                  key={platform.id}
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group block pt-4 ${i < PLATFORMS.length - 1 ? "border-b border-film-ink pb-3.5" : ""}`}
                >
                  <span className="flex items-baseline justify-between">
                    <span className={`${DISPLAY} ${i === 0 ? "text-[56px]" : "text-[40px]"} leading-none`}>{formatPlays(plays)}</span>
                    <span className={SLUG}>{Math.round(percent)}% ↗</span>
                  </span>
                  <span className="mt-1 block text-[17px] italic group-hover:underline">{platform.name}</span>
                  <span aria-hidden className="mt-2.5 block h-2.5 bg-film-ink" style={{ width: `${Math.max(percent, 1.5)}%` }} />
                </a>
              );
            })}
          </section>

          <section className="flex flex-col gap-2.5 border-t border-film-ink py-7 lg:border-t-0 lg:border-l lg:pb-9 lg:pl-7">
            <h2 className={`${SLUG} mb-1`}>Watch on</h2>
            {PLATFORMS.map((platform) => (
              <a
                key={platform.id}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center justify-between bg-film-ink px-[18px] text-film-lime transition-colors hover:text-film-bone"
              >
                <span className={`${DISPLAY} text-2xl`}>{platform.name.replace(" Reels", "").replace(" Shorts", "")}</span>
                <span className={SLUG}>{platform.handle} ↗</span>
              </a>
            ))}
            {/* Only worth saying while one film dominates the total */}
            {share >= 50 && (
              <div className="mt-2.5 border border-film-ink p-4">
                <p className={SLUG}>Correction, printed in advance</p>
                <p className="mt-2 text-[17px] leading-[1.4]">
                  One film is {share}% of the headline number. Take it away and the three platforms run close
                  together. That is the real baseline.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ---------- Everything below: near-black, so the lime is one loud screen, not five ---------- */}
      <div className="bg-film-ink text-film-bone">
        <section className={`${WRAP} pt-[72px] pb-[88px]`} aria-labelledby="showing">
          <h2 id="showing" className={`${DISPLAY} pb-9 text-[clamp(64px,11vw,168px)] leading-[0.9] text-film-lime`}>
            Now showing
          </h2>
          <div className="grid grid-cols-2 items-start gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {withPosters.slice(0, FIRST_WALL).map((film, i) => (
              <Poster key={film.number} film={film} offset={i % 2 === 1} />
            ))}
          </div>
          {withPosters.length > FIRST_WALL && (
            <details className="group mt-10">
              <summary className={`${SLUG} inline-flex min-h-11 cursor-pointer list-none items-center border border-film-rule px-4 text-film-lime hover:border-film-lime [&::-webkit-details-marker]:hidden`}>
                <span className="group-open:hidden">[ Show all {withPosters.length} films ]</span>
                <span className="hidden group-open:inline">[ Earlier films ]</span>
              </summary>
              <div className="mt-8 grid grid-cols-2 items-start gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
                {withPosters.slice(FIRST_WALL).map((film, i) => (
                  <Poster key={film.number} film={film} offset={i % 2 === 1} />
                ))}
              </div>
            </details>
          )}
        </section>

        <section className={WRAP} aria-labelledby="bets">
          <div className="flex flex-wrap items-end justify-between gap-3 border-t-4 border-film-lime pt-3.5">
            <h2 id="bets" className={`${DISPLAY} text-[clamp(48px,7vw,104px)] leading-[0.95] text-film-lime`}>
              Classifieds: bets placed
            </h2>
            <p className={`${SLUG} text-film-dim`}>One question every Sunday · wrong calls printed too</p>
          </div>
          <ul className="mt-5 grid border-t border-l border-film-rule sm:grid-cols-2 lg:grid-cols-4">
            {bets.map((bet) => (
              <li key={bet.date} className="flex flex-col gap-3 border-r border-b border-film-rule p-5">
                <p className={`${SLUG} flex justify-between`}>
                  <span className="text-film-dim">{shortDate(bet.date)}</span>
                  <span className="bg-film-lime px-2 py-0.5 text-film-ink">{bet.verdict}</span>
                </p>
                <p className={`${DISPLAY} text-[30px] leading-[1.02]`}>{bet.bet}</p>
                <p className="text-[17px] leading-[1.4]">
                  <i>Changed:</i> {bet.change}
                </p>
                <p className="border-t border-dashed border-film-rule pt-3 text-[17px] leading-[1.4] font-semibold text-film-lime">
                  {bet.result}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${WRAP} pt-[88px]`} aria-labelledby="travelled">
          <div className="flex flex-wrap items-end justify-between gap-3 border-t-4 border-film-lime pt-3.5">
            <h2 id="travelled" className={`${DISPLAY} text-[clamp(48px,7vw,104px)] leading-[0.95] text-film-lime`}>
              What travelled
            </h2>
            <p className={`${SLUG} text-film-dim`}>League table · best platform per film · bar on a log scale</p>
          </div>
          <ol className="mt-5 border-b border-film-rule">
            {ranked.map((film, i) => (
              <li key={film.number} className="grid grid-cols-[40px_1fr_auto] items-center gap-x-4 gap-y-1 border-t border-film-rule py-2.5 sm:grid-cols-[56px_minmax(0,3fr)_minmax(0,1fr)_64px_110px] sm:gap-x-5">
                <span aria-hidden className={`${DISPLAY} text-[34px] leading-none sm:text-[44px]`}>{i + 1}</span>
                <span className="text-[20px] leading-[1.15] font-semibold sm:text-[clamp(22px,2.3vw,30px)]">{film.title}</span>
                <span aria-hidden className="col-span-2 col-start-2 row-start-2 h-2 sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:h-3.5">
                  <span className="block h-full bg-film-lime" style={{ width: `${logWidth(film.best.plays, maxPlays)}%` }} />
                </span>
                <span className={`${SLUG} hidden text-film-dim sm:col-start-4 sm:row-start-1 sm:block`}>{PLATFORM_SHORT[film.best.platform]}</span>
                <span className={`${DISPLAY} col-start-3 row-start-1 text-right text-[22px] sm:col-start-5 sm:text-[28px]`}>
                  {formatPlays(film.best.plays)}
                  <span className="sr-only"> plays on {PLATFORM_SHORT[film.best.platform]}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${WRAP} pt-[88px]`} aria-labelledby="press-run">
          <h2 id="press-run" className={`${SLUG} pb-3 text-film-dim`}>
            The press run, daily
          </h2>
          <ol className={`${DISPLAY} flex flex-wrap items-baseline gap-x-5 gap-y-1.5 border-y border-film-rule py-[18px] text-[clamp(24px,2.9vw,42px)] leading-[1.15]`}>
            {[
              ["08:10", "Topics"],
              ["code", "Film"],
              ["human", "Review"],
              ["×3", "Post"],
              ["07:26", "Stats"],
              ["Sun", "Review"],
            ].map(([when, step], i, all) => (
              <li key={`${when}-${step}`} className="flex items-baseline gap-x-5">
                <span>
                  <span className={`${SLUG} align-super text-film-dim`}>{when}</span> {step}
                </span>
                {i < all.length - 1 && (
                  <span aria-hidden className="text-film-lime">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-[720px] text-[18px] leading-normal">
            An agent ranks the day&apos;s stories by the questions people type. Claude sources the facts and writes the
            film as code. I watch every cut on my phone, and nothing posts without my word.
          </p>
        </section>

        <footer className={`${WRAP} pt-24 pb-10`}>
          <div className="flex flex-wrap items-end justify-between gap-7 bg-film-lime p-7 text-film-ink sm:p-[clamp(28px,5vw,64px)]">
            <p className={`${DISPLAY} min-w-0 flex-[999_1_420px] text-[48px] leading-[0.92] sm:text-[clamp(48px,8vw,128px)]`}>
              Want this loop for your brand?
            </p>
            <OpenPanelButton
              panel="inquiry"
              className={`${DISPLAY} bg-film-ink px-6 py-4 text-[26px] text-film-lime transition-colors hover:text-film-bone`}
            >
              Work with Hao →
            </OpenPanelButton>
          </div>
          <div className={`${SLUG} flex flex-wrap justify-between gap-x-6 gap-y-1 pt-4 text-film-dim`}>
            <span>© Hao Li · Vancouver, BC</span>
            <span>Approved by Bruce, editor-in-chief</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
