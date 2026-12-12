import type { Language } from '@/components/providers/LanguageProvider';
import { getSiteConfig } from '@/content/site';
import { getAboutContent } from '@/content/about';
import { getExperienceContent } from '@/content/experience';
import { getEducationContent } from '@/content/education';
import { getSkillsContent } from '@/content/skills';

const FALLBACK_LOCAL_URL = 'http://localhost:3000';

/**
 * Resolves the canonical site URL cleanly without trailing slash.
 * Falls back to localhost during local builds when VITE_SITE_URL is unset.
 */
export function getSiteUrl(): string {
  const raw = getSiteConfig('en').seo.siteUrl.trim();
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
export function buildPersonJsonLd(
  language: Language = 'en'
): Record<string, unknown> {
  const { identity, links } = getSiteConfig(language);
  const aboutContent = getAboutContent(language);
  const experienceContent = getExperienceContent(language);
  const educationContent = getEducationContent(language);
  const skillsContent = getSkillsContent(language);

  const currentRole = experienceContent.entries.find((entry) => entry.isCurrent);
  const allSkills = skillsContent.groups.flatMap((group) => group.skills);
  const sameAs = [links.linkedinUrl.trim(), links.githubUrl.trim()].filter(Boolean);

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    inLanguage: language,
    name: identity.formalName,
    alternateName: identity.name,
    jobTitle: identity.title,
    description: aboutContent.paragraphs[0],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IR',
      addressLocality: language === 'fa' ? 'اردبیل' : 'Ardabil',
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

  if (links.phone.trim()) {
    jsonLd.telephone = links.phone.trim();
  }

  return jsonLd;
}
