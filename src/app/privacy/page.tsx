import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import ArticleBody from "@/components/ArticleBody";
import TopBar from "@/components/TopBar";

// The policy text lives in content/privacy.md. src/app/privacy.test.ts checks
// that it names every outside service the code sends visitor data to.
// Update the date whenever the text changes.
const LAST_UPDATED = "December 3, 2026";

export const metadata: Metadata = {
  title: "Privacy policy — Hao Li",
  description: "What haoli.ai collects, why, who handles it and how to ask for it to be deleted.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  // Read at build time: the page is statically generated
  const markdown = fs.readFileSync(path.join(process.cwd(), "content", "privacy.md"), "utf8");

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-[680px] px-4 pb-20 sm:px-6">
        <Link href="/" className="-my-2 inline-block py-2 text-[13px] text-muted hover:text-accent">
          ← Back to home
        </Link>
        <h1 className="mt-8 text-[32px] leading-tight font-bold tracking-[-0.03em]">Privacy policy</h1>
        <p className="mt-3 font-mono text-[12px] text-muted">Last updated {LAST_UPDATED}</p>
        <div className="mt-8">
          <ArticleBody markdown={markdown} />
        </div>
      </main>
    </>
  );
}
