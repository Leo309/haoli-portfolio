import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { products } from "./site";

// Everything a visitor or AskHao can see: product cards, case studies and AskHao's knowledge base
function siteText(): string {
  const files = [
    ...["data", "content/work", "content/lab"].flatMap((dir) =>
      fs.readdirSync(path.join(process.cwd(), dir)).filter((f) => f.endsWith(".md")).map((f) => path.join(dir, f)),
    ),
  ];
  return files.map((f) => fs.readFileSync(path.join(process.cwd(), f), "utf8")).join("\n") + JSON.stringify(products);
}

describe("product listings", () => {
  it("no longer lists CollabZen anywhere: its domain is for sale", () => {
    expect(products.map((p) => p.name)).not.toContain("CollabZen");
    expect(siteText()).not.toMatch(/collabzen/i);
  });

  it("lists Paper Rich under its current name and address", () => {
    const paperRich = products.find((p) => p.name === "Paper Rich");
    expect(paperRich?.url).toBe("https://paperrich.app");
    expect(siteText()).not.toContain("realreturns.skynexdigital.com");
  });

  it("shows GeoGrade as live", () => {
    expect(products.find((p) => p.name === "GeoGrade")?.status).toBe("live");
  });
});
