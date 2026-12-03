import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { metadata } from "./privacy/page";

const policy = fs.readFileSync(path.join(process.cwd(), "content", "privacy.md"), "utf8");
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

// Every outside service that receives visitor data must be named in the policy
describe("privacy policy", () => {
  it("names Anthropic while Ask my AI sends questions to it", () => {
    expect(read("src/app/api/ask/route.ts")).toContain("@anthropic-ai/sdk");
    expect(policy).toContain("Anthropic");
  });

  it("names Google Analytics and Vercel Web Analytics while the layout loads them", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain("googletagmanager.com");
    expect(layout).toContain("@vercel/analytics");
    expect(policy).toContain("Google Analytics");
    expect(policy).toContain("Vercel Web Analytics");
  });

  it("says who runs the site and how to reach him", () => {
    expect(policy).toContain("Hao Li");
    expect(policy).toContain("hi@haoli.ai");
  });

  it("points at itself as the canonical URL", () => {
    expect(metadata.alternates?.canonical).toBe("/privacy");
  });
});
