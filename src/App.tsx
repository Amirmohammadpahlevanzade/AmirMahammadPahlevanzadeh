import * as React from 'react';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { Skills } from '@/components/sections/Skills';
import { Certifications } from '@/components/sections/Certifications';
import { Education } from '@/components/sections/Education';
import { Contact } from '@/components/sections/Contact';
import { siteConfig } from '@/content/site';
import { publicAssetExists } from '@/lib/assets';
import { buildPersonJsonLd } from '@/lib/seo';

export function App() {
  const hasProfilePhoto = publicAssetExists(siteConfig.links.profilePhoto);
  const hasResumeFile = publicAssetExists(siteConfig.links.resumeUrl);

  React.useEffect(() => {
    document.documentElement.lang = siteConfig.locale;
    document.documentElement.dir = siteConfig.dir;

    const scriptId = 'person-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildPersonJsonLd());
  }, []);

  return (
    <ThemeProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <div id="top" className="relative flex min-h-screen flex-col">
        <div
          className="pointer-events-none fixed inset-0 -z-10 bg-topology-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_80%)]"
          aria-hidden="true"
        />
        <Navbar
          brandInitials={siteConfig.identity.initials}
          brandAriaLabel={siteConfig.navigation.brandAriaLabel}
          navItems={siteConfig.navigation.items}
          ctaLabel={siteConfig.navigation.ctaLabel}
          ctaHref={siteConfig.navigation.ctaHref}
        />
        <main id="main-content" className="flex-1">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Hero
              hasProfilePhoto={hasProfilePhoto}
              hasResumeFile={hasResumeFile}
            />
            <About />
            <Experience />
            <Skills />
            <Certifications />
            <Education />
            <Contact />
          </div>
        </main>
        <Footer
          name={siteConfig.identity.name}
          builtWithLabel={siteConfig.footer.builtWithLabel}
          backToTopLabel={siteConfig.footer.backToTopLabel}
          copyrightSuffix={siteConfig.footer.copyrightSuffix}
        />
      </div>
    </ThemeProvider>
  );
}
