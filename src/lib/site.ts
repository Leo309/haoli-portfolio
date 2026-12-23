// Typed site data for the home page. Long-form content (case studies, lab posts,
// AskHao's knowledge base) lives in Markdown under content/ and data/.

export type Status = "live" | "paused" | "experiment";

// Status is always shown as text next to its colored dot, never by color alone
export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  paused: "Paused",
  experiment: "Experiment",
};

export interface Product {
  name: string;
  status: Status;
  description: string;
  url: string;
  displayUrl: string;
  // Shown when there is no icon file, and behind the icon while it loads
  tile: { letter: string; bg: string; fg: string };
  icon?: string; // path under public/
}

export interface LabEntry {
  date: string; // YYYY-MM
  title: string;
  description: string;
  status: Status;
  href?: string;
  opensAsk?: boolean;
}

export interface ExperienceEntry {
  years: string;
  role: string;
  org: string;
}

// Month AskHao v2 and its write-up go live; update if the launch slips
export const LAUNCH_MONTH = "2026-10";

export const profile = {
  name: "Hao Li",
  location: "Vancouver, BC",
  // No full stop: Hao wants the headline to read as a mark, not a sentence
  headline: "I rewire businesses for AI",
  subline:
    "Electricity changed everything that was plugged into it. AI is doing that again. I build the tools and automations that get your business switched over.",
  availability: "Open to projects & AI roles",
};

const LINKEDIN_URL = "https://www.linkedin.com/in/haoli-leo/";

export const links = {
  linkedin: LINKEDIN_URL,
  github: "https://github.com/Leo309",
  x: "https://x.com/haoliai",
  // The haoli.ai film channels
  tiktok: "https://www.tiktok.com/@haoli.ai",
  instagram: "https://www.instagram.com/haoli.ai/",
  youtube: "https://www.youtube.com/@haoliai",
  // Forwarded to Hao's inbox by Cloudflare Email Routing
  email: "hi@haoli.ai",
  skynex: "https://www.skynexdigital.com",
  // No resume PDF yet, so LinkedIn stands in; switch to "/resume.pdf" once it exists
  resume: LINKEDIN_URL,
};

export const products: Product[] = [
  {
    name: "GeoGrade",
    status: "live",
    description: "Does ChatGPT recommend your clinic? AI search visibility audits for local businesses.",
    url: "https://geograde.ai",
    displayUrl: "geograde.ai",
    tile: { letter: "G", bg: "#eef7d0", fg: "#5c7a12" },
    icon: "/products/geograde.svg",
  },
  {
    name: "CrushWatch",
    status: "live",
    description: "A Claude skill that tracks Instagram follower changes, privately on your own machine.",
    url: "https://crushwatch.app",
    displayUrl: "crushwatch.app",
    tile: { letter: "C", bg: "#f6e7ea", fg: "#9a3b52" },
    icon: "/products/crushwatch.svg",
  },
  {
    name: "Paper Rich",
    status: "live",
    description: "What your money really earned after inflation, across 7 economies.",
    url: "https://paperrich.app",
    displayUrl: "paperrich.app",
    tile: { letter: "P", bg: "#e6eef8", fg: "#2f5f9e" },
    icon: "/products/paper-rich.svg",
  },
];

// Newest first
export const lab: LabEntry[] = [
  {
    date: "2026-12",
    title: "I ran 73 answers that two AI models both called correct",
    description: "24 broke something that worked before, 12 by the fairer count",
    status: "live",
    href: "/lab/two-ai-judges-agreed",
  },
  {
    date: LAUNCH_MONTH,
    title: "Why I removed RAG from my own agent",
    description: "When long context beats retrieval",
    status: "live",
    href: "/lab/why-i-removed-rag",
  },
  {
    date: LAUNCH_MONTH,
    title: "AskHao",
    description: "An agent that answers questions about me, with sources",
    status: "live",
    opensAsk: true,
  },
  {
    date: "2026-03",
    title: "TikTok → ad video pipeline",
    description: "Trends to storyboard to ad, on n8n",
    status: "experiment",
  },
];

export const experience: ExperienceEntry[] = [
  {
    years: "2026 — now",
    role: "Data Analysis & Research Officer",
    org: "Vancity Community Foundation · Reaching Home",
  },
  { years: "2025 — now", role: "Founder", org: "Skynex Digital" },
  { years: "2024", role: "SQL / Data Visualization Developer", org: "University of Victoria" },
];

export const whyIBuild = {
  heading: "A few hours of work. Thousands saved every year.",
  paragraphs: [
    "A team down the hall mentioned it was time to renew their software subscription again: several thousand dollars a year, for a tool that did a simple data transformation. No one on the team had the skills to replace it. I spent a few hours writing a small Python tool, packaged so they could run it themselves, and they cancelled the subscription.",
    "That's when it clicked. Most businesses don't need more software. They need someone who can build the small thing that fits. AI makes that faster and cheaper than ever. So that's what I do.",
  ],
};
