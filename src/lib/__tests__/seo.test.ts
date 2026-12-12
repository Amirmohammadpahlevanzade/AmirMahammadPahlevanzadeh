import { describe, expect, it } from 'vitest';
import { buildPersonJsonLd, getSiteUrl, hasConfiguredProductionUrl } from '@/lib/seo';

describe('seo helpers', () => {
  it('falls back to localhost URL when VITE_SITE_URL is unset', () => {
    expect(getSiteUrl()).toBe('http://localhost:3000');
    expect(hasConfiguredProductionUrl()).toBe(false);
  });

  it('builds Schema.org Person JSON-LD from verified portfolio content', () => {
    const jsonLd = buildPersonJsonLd();

    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@type']).toBe('Person');
    expect(jsonLd.name).toBe('Amir Mohammad Pahlevanzadeh');
    expect(jsonLd.alternateName).toBe('Amir Pahlevanzadeh');
    expect(jsonLd.jobTitle).toBe('Network Engineer');
    expect(jsonLd.address).toEqual({
      '@type': 'PostalAddress',
      addressCountry: 'IR',
      addressLocality: 'Ardabil',
      name: 'Iran - Ardabil',
    });
    expect(jsonLd.worksFor).toEqual({
      '@type': 'Organization',
      name: 'ACO Battery',
    });
    expect(Array.isArray(jsonLd.alumniOf)).toBe(true);
    expect(jsonLd.email).toBe('mailto:amirpz.anonymous@gmail.com');
    expect(jsonLd.telephone).toBe('+989190962617');
    expect(jsonLd.sameAs).toEqual([
      'https://www.linkedin.com/in/amir-pahlevanzadeh-50484a454/',
      'https://github.com/Amirmohammadpahlevanzade',
    ]);
    expect(jsonLd.url).toBeUndefined();
  });
});
