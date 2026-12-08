import { siteConfig } from '@/content/site';
import { aboutContent } from '@/content/about';
import { experienceContent } from '@/content/experience';
import { educationContent } from '@/content/education';
import { skillsContent } from '@/content/skills';

const FALLBACK_LOCAL_URL = 'http://localhost:3000';

/**
 * Resolves the canonical site URL cleanly without trailing slash.
 * Falls back to localhost during local builds when VITE_SITE_URL is unset.
 */
export function getSiteUrl(): string {
  const raw = siteConfig.seo.siteUrl.trim();
  if (!raw) {
    return FALLBACK_LOCAL_URL;
  }

  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return FALLBACK_LOCAL_URL;
  }
}

export function hasConfiguredProductionUrl(): boolean {
  const url = getSiteUrl();
  return !url.startsWith('http://localhost');
}

/**
 * Generates Schema.org Person structured data (JSON-LD) using strictly verified facts.
 * Uses the formal full name ("Amir Mohammad Pahlevanzadeh") as specified for metadata/JSON-LD.
 */
export function buildPersonJsonLd(): Record<string, unknown> {
  const { identity, links } = siteConfig;
  const currentRole = experienceContent.entries.find((entry) => entry.isCurrent);
  const allSkills = skillsContent.groups.flatMap((group) => group.skills);
  const sameAs = [links.linkedinUrl.trim()].filter(Boolean);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: identity.formalName,
    alternateName: identity.name,
    jobTitle: identity.title,
    description: aboutContent.paragraphs[0],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IR',
      name: identity.location,
    },
    knowsAbout: allSkills,
    alumniOf: educationContent.entries.map((entry) => ({
      '@type': 'CollegeOrUniversity',
      name: entry.institution,
    })),
  };

  if (hasConfiguredProductionUrl()) {
    jsonLd.url = getSiteUrl();
  }

  if (currentRole) {
    jsonLd.worksFor = {
      '@type': 'Organization',
      name: currentRole.company,
    };
  }

  if (sameAs.length > 0) {
    jsonLd.sameAs = sameAs;
  }

  if (links.email.trim()) {
    jsonLd.email = `mailto:${links.email.trim()}`;
  }

  return jsonLd;
}
