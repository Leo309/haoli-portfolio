// /llms.txt: a plain-text summary of the site for AI assistants (llmstxt.org).
// Built from the same content files as the pages, so new case studies and lab
// posts show up here without anyone editing this file.
import { getCases, getLabPosts } from "@/lib/content";
import { links, profile } from "@/lib/site";
import { SITE_URL } from "@/lib/seo";

// Rendered once at build time and served as a static file.
export const dynamic = "force-static";

export async function GET() {
  const lines = [
    `# ${profile.name}`,
    "",
    // Third person throughout: profile.subline is written as "I ...", which reads
    // wrong after a sentence about Hao, so it isn't reused here.
    `> ${profile.name} is an AI engineer in ${profile.location}, Canada. He rewires businesses for AI: he builds the tools and automations that move a company's everyday work onto it.`,
    "",
    `He runs Skynex Digital (https://skynexdigital.com/). Availability: ${profile.availability}.`,
    "",
    "## Case studies",
    "",
    ...getCases().map((c) => `- [${c.title}](${SITE_URL}/work/${c.slug}): ${c.summary}`),
    "",
    "## Lab",
    "",
    ...getLabPosts().map((p) => `- [${p.title}](${SITE_URL}/lab/${p.slug}): ${p.summary}`),
    "",
    "## Contact",
    "",
    `- Email: ${links.email}`,
    `- LinkedIn: ${links.linkedin}`,
    `- GitHub: ${links.github}`,
    `- X: ${links.x}`,
    `- TikTok (haoli.ai films): ${links.tiktok}`,
    `- Instagram (haoli.ai films): ${links.instagram}`,
    `- YouTube (haoli.ai films): ${links.youtube}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
