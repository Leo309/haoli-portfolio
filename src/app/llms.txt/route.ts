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
    `> ${profile.name} is an AI engineer in ${profile.location}, Canada. ${profile.subline}`,
    "",
    `He runs Skynex Digital (https://skynexdigital.com/) and is ${profile.availability.toLowerCase()}.`,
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
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
