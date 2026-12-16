import Image from "next/image";
import Link from "next/link";
import { getFilmStats, HOME_POSTERS, shortDate, shortPlays } from "@/lib/films";
import SectionHeader from "./SectionHeader";

// The door to /films. It stays in the home page's light style on purpose:
// the channel's loud colors start only after the click.
export default async function Films() {
  const stats = await getFilmStats();
  const { totals } = stats;
  const topReel = Math.max(0, ...stats.films.map((f) => f.best.plays));
  const withPosters = stats.films.filter((f) => f.poster);
  const picked = HOME_POSTERS.flatMap((slug) => withPosters.filter((f) => f.slug === slug));
  // If a hand-picked film ever leaves the snapshot, fall back to the newest ones
  const posters = picked.length === 3 ? picked : withPosters.slice(0, 3);
  const numbers = [
    { value: shortPlays(totals.plays), label: "plays", accent: true },
    { value: String(totals.films), label: "films" },
    { value: "3", label: "platforms" },
    { value: shortPlays(topReel), label: "top film" },
  ];

  return (
    <section aria-labelledby="films">
      <SectionHeader id="films" title="haoli.ai Films" link={{ href: "/films", label: `Updated ${shortDate(stats.generatedAt)} →` }} />
      <Link
        href="/films"
        className="group flex flex-col gap-6 rounded-2xl border border-line bg-card p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-14px_rgb(38_37_31/0.2)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-row sm:items-center sm:p-6"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-4">
          <span className="flex items-center gap-2.5">
            <Image src="/bruce.jpg" alt="" width={28} height={28} className="size-7 rounded-lg" />
            <span className="font-mono text-[11px] tracking-[0.06em] text-muted uppercase">A video channel run like a product</span>
          </span>
          <span className="text-[22px] leading-[1.15] font-bold tracking-[-0.02em] sm:text-[26px]">
            One prompt becomes a finished film. The numbers are public.
          </span>
          <span className="flex flex-wrap gap-x-6 gap-y-2">
            {numbers.map((n) => (
              <span key={n.label}>
                <span className={`block text-[28px] leading-tight font-extrabold tracking-[-0.03em] ${n.accent ? "text-accent" : ""}`}>{n.value}</span>
                <span className="block font-mono text-[10.5px] tracking-[0.06em] text-muted uppercase">{n.label}</span>
              </span>
            ))}
          </span>
          <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-[10px] bg-accent px-4 text-[13.5px] font-semibold text-white">
            Open the dashboard <span aria-hidden className="transition-transform group-hover:translate-x-[3px]">→</span>
          </span>
        </span>
        <span aria-hidden className="flex shrink-0 justify-center gap-2 sm:w-[40%]">
          {posters.map((film, i) => (
            <Image
              key={film.number}
              src={film.poster!}
              alt=""
              width={720}
              height={1280}
              sizes="120px"
              className={`aspect-[9/16] w-[30%] rounded-lg border border-line object-cover ${i === 1 ? "" : "mt-6"}`}
            />
          ))}
        </span>
      </Link>
    </section>
  );
}
