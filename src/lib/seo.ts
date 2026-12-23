// What search engines and AI assistants are told about the site owner.
import { links, profile } from "@/lib/site";

export const SITE_URL = "https://haoli.ai";

// Google Analytics 4: property "haoli.ai" in the "Skynex Digital" account.
// Public by design (it ships in every page), so it lives in code, not a secret.
export const GA_MEASUREMENT_ID = "G-2S0B8T7T03";

/**
 * Structured data (JSON-LD) for the home page. Search engines and AI assistants
 * use it to connect haoli.ai and these profiles to the same person.
 */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/avatar.png`,
    description: profile.subline,
    jobTitle: "AI engineer",
    email: `mailto:${links.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Vancouver", addressRegion: "BC", addressCountry: "CA" },
    worksFor: { "@type": "Organization", name: "Skynex Digital", url: "https://skynexdigital.com/" },
    sameAs: [links.linkedin, links.github, links.x, links.tiktok, links.instagram, links.youtube],
  };
}
