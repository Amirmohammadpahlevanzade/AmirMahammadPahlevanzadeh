import * as React from 'react';
import { ArrowDownRight, ArrowRight, Briefcase, FileText, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TopologyGraphic } from '@/components/graphics/TopologyGraphic';
import { FadeIn } from '@/components/ui/FadeIn';
import { siteConfig } from '@/content/site';
import { aboutContent } from '@/content/about';

interface HeroProps {
  hasProfilePhoto: boolean;
  hasResumeFile: boolean;
}

/**
 * Split-column Hero section pairing Amir Pahlevanzadeh's identity,
 * positioning statement, current role context, and primary/secondary CTAs
 * alongside the lightweight animated network topology diagram.
 */
export function Hero({ hasProfilePhoto, hasResumeFile }: HeroProps) {
  const { identity, hero, links } = siteConfig;
  const [photoFailed, setPhotoFailed] = React.useState(false);
  const showProfilePhoto =
    hasProfilePhoto && Boolean(links.profilePhoto) && !photoFailed;

  return (
    <section
      aria-label="Introduction"
      className="relative border-b border-border py-14 sm:py-20 lg:py-24"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Identity, Positioning, Context & Actions */}
        <div className="lg:col-span-7">
          <FadeIn yOffset={12}>
            {/* Identity Avatar + Title Row */}
            <div className="flex items-center gap-4">
              {showProfilePhoto ? (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-strong bg-surface">
                  <img
                    src={links.profilePhoto}
                    alt={`${identity.name} portrait`}
                    loading="eager"
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoFailed(true)}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-surface font-display text-lg font-semibold tracking-tight text-primary"
                >
                  {identity.initials}
                </div>
              )}

              <div className="min-w-0">
                <p className="font-mono text-xs font-medium tracking-wider text-primary">
                  {identity.title}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80" aria-hidden="true" />
                  <span>{identity.location}</span>
                </div>
              </div>
            </div>

            {/* Primary Display Heading */}
            <h1 className="mt-7 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] text-balance">
              {identity.name}
            </h1>

            {/* Concise Positioning Statement from About text */}
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {aboutContent.headlineSummary}
            </p>

            {/* Current Role Context Row */}
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-border py-3.5 text-sm">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <Briefcase className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{hero.currentRoleLabel}:</span>
              </span>
              <span className="font-medium text-foreground">
                {identity.currentRoleBadge}
              </span>
            </div>

            {/* Action Controls */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <a href={hero.primaryCtaHref}>
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>

              <Button asChild variant="secondary" size="lg">
                <a href={hero.secondaryCtaHref}>
                  <span>{hero.secondaryCtaLabel}</span>
                  <ArrowDownRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </a>
              </Button>

              {hasResumeFile && links.resumeUrl ? (
                <Button asChild variant="outline" size="lg">
                  <a
                    href={links.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    <span>Resume</span>
                  </a>
                </Button>
              ) : null}
            </div>
          </FadeIn>
        </div>

        {/* Right Column: Architectural Network Topology Visual */}
        <div className="lg:col-span-5">
          <FadeIn delay={0.08} yOffset={16}>
            <TopologyGraphic />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
