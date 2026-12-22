import { describe, expect, it, vi } from "vitest";

// next/font only works inside the Next compiler
vi.mock("next/font/google", () => ({ Geist: () => ({ variable: "" }), Geist_Mono: () => ({ variable: "" }) }));
import { generateMetadata as caseMetadata } from "./work/[slug]/page";
import { generateMetadata as labMetadata } from "./lab/[slug]/page";
import { metadata as homeMetadata } from "./page";
import { GET as llmsTxt } from "./llms.txt/route";
import { personJsonLd } from "@/lib/seo";
import { getCases, getLabPosts } from "@/lib/content";

// Each page names itself as the canonical URL. A canonical set in the root layout
// would be inherited by every page and tell Google they are all copies of the home page.
describe("canonical URLs", () => {
  it("home page points at itself", () => {
    expect(homeMetadata.alternates?.canonical).toBe("/");
  });

  it("case pages point at their own URL", async () => {
    const meta = await caseMetadata({ params: Promise.resolve({ slug: "dtc-cold-email" }) });
    expect(meta.alternates?.canonical).toBe("/work/dtc-cold-email");
  });

  it("lab posts point at their own URL", async () => {
    const meta = await labMetadata({ params: Promise.resolve({ slug: "why-i-removed-rag" }) });
    expect(meta.alternates?.canonical).toBe("/lab/why-i-removed-rag");
  });
});

describe("structured data", () => {
  it("describes Hao as a Person with his public profiles", () => {
    const data = personJsonLd();
    expect(data["@type"]).toBe("Person");
    expect(data.name).toBe("Hao Li");
    expect(data.url).toBe("https://haoli.ai/");
    expect(data.sameAs).toContain("https://www.linkedin.com/in/haoli-leo/");
    expect(data.sameAs).toContain("https://github.com/Leo309");
    expect(data.sameAs).toContain("https://x.com/haoliai");
    expect(data.sameAs).toContain("https://www.tiktok.com/@haoli.ai");
    expect(data.sameAs).toContain("https://www.instagram.com/haoli.ai/");
    expect(data.sameAs).toContain("https://www.youtube.com/@haoliai");
  });
});

describe("llms.txt", () => {
  it("is plain text that links every case study and lab post", async () => {
    const res = await llmsTxt();
    expect(res.headers.get("content-type")).toContain("text/plain");
    const body = await res.text();
    expect(body.startsWith("# Hao Li")).toBe(true);
    for (const study of getCases()) expect(body).toContain(`https://haoli.ai/work/${study.slug}`);
    for (const post of getLabPosts()) expect(body).toContain(`https://haoli.ai/lab/${post.slug}`);
  });
});
