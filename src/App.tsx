import * as React from 'react';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import {
  LanguageProvider,
  useLanguage,
} from '@/components/providers/LanguageProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgressTrace } from '@/components/layout/ScrollProgressTrace';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Experience } from '@/components/sections/Experience';
import { Skills } from '@/components/sections/Skills';
import { Certifications } from '@/components/sections/Certifications';
import { Education } from '@/components/sections/Education';
import { Contact } from '@/components/sections/Contact';
import { getSiteConfig } from '@/content/site';
import { publicAssetExists } from '@/lib/assets';
import { buildPersonJsonLd } from '@/lib/seo';

function PortfolioShell() {
  const { language } = useLanguage();
  const siteConfig = getSiteConfig(language);

  const hasProfilePhoto = publicAssetExists(siteConfig.links.profilePhoto);
  const hasMobilePhoto = publicAssetExists(siteConfig.links.profilePhotoMobile);
  const hasResumeFile = publicAssetExists(siteConfig.links.resumeUrl);

  React.useEffect(() => {
    document.documentElement.lang = siteConfig.locale;
    document.documentElement.dir = siteConfig.dir;
    document.title = siteConfig.seo.title;

    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
      descriptionMeta.setAttribute('content', siteConfig.seo.description);
    }

    const scriptId = 'person-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildPersonJsonLd(language));
  }, [language, siteConfig]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        {siteConfig.skipToContentLabel}
      </a>
      <div id="top" className="relative flex min-h-screen flex-col">
        <ScrollProgressTrace isRtl={language === 'fa'} />
        <div
          className="pointer-events-none fixed inset-0 -z-20 bg-topology-grid opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_80%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed inset-0 -z-10 bg-noise-grain"
          aria-hidden="true"
        />
        <Navbar
          brandInitials={siteConfig.identity.initials}
          brandAriaLabel={siteConfig.navigation.brandAriaLabel}
          primaryNavAriaLabel={siteConfig.navigation.primaryNavAriaLabel}
          mobileNavAriaLabel={siteConfig.navigation.mobileNavAriaLabel}
          mobileMenuTitle={siteConfig.navigation.mobileMenuTitle}
          openMenuAriaLabel={siteConfig.navigation.openMenuAriaLabel}
          closeMenuAriaLabel={siteConfig.navigation.closeMenuAriaLabel}
          navItems={siteConfig.navigation.items}
          ctaLabel={siteConfig.navigation.ctaLabel}
          ctaHref={siteConfig.navigation.ctaHref}
        />
        <main id="main-content" className="flex-1">
          <Hero
            hasProfilePhoto={hasProfilePhoto}
            hasMobilePhoto={hasMobilePhoto}
            hasResumeFile={hasResumeFile}
          />
          <div
            aria-hidden="true"
            className="relative border-b border-border bg-gradient-to-b from-[#040812] via-[#040812]/35 to-background py-3"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 font-mono text-[10px] tracking-[0.18em] text-muted-foreground/80 sm:px-6 lg:px-8">
              <span dir="ltr">SYS.HANDOFF // 01</span>
              <span className="h-px flex-1 mx-4 bg-gradient-to-r from-primary/30 via-border-strong to-secondary/30" />
              <span dir="ltr">SPATIAL NOC COMMAND</span>
            </div>
          </div>
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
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
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PortfolioShell />
      </LanguageProvider>
    </ThemeProvider>
  );
}
