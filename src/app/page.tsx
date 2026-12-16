import Sidebar from "@/components/Sidebar";
import Reveal from "@/components/Reveal";
import ClientResults from "@/components/sections/ClientResults";
import Films from "@/components/sections/Films";
import Products from "@/components/sections/Products";
import Lab from "@/components/sections/Lab";
import WhyIBuild from "@/components/sections/WhyIBuild";
import Experience from "@/components/sections/Experience";
import { getCases } from "@/lib/content";
import { personJsonLd } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";

// Canonical is set per page: one in the root layout would be inherited by every
// case and lab page and mark them all as copies of the home page.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// The films module shows live play counts; rebuild at most once an hour to pick up a new read
export const revalidate = 3600;

export default function Home() {
  // Read at build time: the home page is statically generated
  const cases = getCases();

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:flex lg:gap-12 lg:px-12">
      {/* Structured data about Hao. "<" is escaped so the JSON can never close the tag. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c") }}
      />
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-10 pt-12 pb-10 lg:py-20">
        <Reveal>
          <ClientResults cases={cases} />
        </Reveal>
        <Reveal>
          <Films />
        </Reveal>
        <Reveal>
          <Products />
        </Reveal>
        <Reveal>
          <Lab />
        </Reveal>
        <Reveal>
          <WhyIBuild />
        </Reveal>
        <Reveal>
          <Experience />
        </Reveal>
        <footer className="pt-6 text-[12.5px] text-muted">
          © Hao Li ·{" "}
          <Link href="/privacy" className="hover:text-accent">
            Privacy
          </Link>
        </footer>
      </main>
    </div>
  );
}
