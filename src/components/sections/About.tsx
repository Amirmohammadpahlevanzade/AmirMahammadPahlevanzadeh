import * as React from 'react';
import { Briefcase, GraduationCap, MapPin, Orbit } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getAboutContent } from '@/content/about';
import { cn } from '@/lib/utils';

const LazyNetworkCore3D = React.lazy(
  () => import('@/components/three/NetworkCore3D')
);

const GLANCE_ICONS = [Briefcase, MapPin, GraduationCap] as const;

/**
 * Spatial Bento About section pairing the engineering narrative and interactive
 * focus-area pills with a lazy-loaded interactive 3D NetworkCore3D visualization
 * and 3-up TiltCard3D "At a Glance" telemetry cards.
 */
export function About() {
  const { language } = useLanguage();
  const aboutContent = getAboutContent(language);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(0);

  const effectiveIndex = hoveredIndex ?? selectedIndex;
  const activeFocusLabel =
    effectiveIndex !== null && aboutContent.focusAreas[effectiveIndex]
      ? aboutContent.focusAreas[effectiveIndex]
      : aboutContent.focusAreas[0] ?? '';

  const localeZero = language === 'fa' ? '۰۱' : '01';
  const glanceCodes =
    language === 'fa'
      ? [`${localeZero}.الف`, `${localeZero}.ب`, `${localeZero}.ج`]
      : ['01.A', '01.B', '01.C'];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={aboutContent.sectionIndex}
          label={aboutContent.sectionLabel}
          title={aboutContent.sectionTitle}
          headingId="about-heading"
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Narrative + Interactive Focus Areas Bento Card */}
          <div className="glass-panel holo-border flex flex-col justify-between rounded-2xl border border-border p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-5 border-s-2 border-primary/40 ps-5">
              {aboutContent.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base leading-[1.85] text-foreground/90 sm:text-[1.0625rem]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 border-t border-border pt-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-mono text-xs font-medium tracking-wider text-primary">
                  {aboutContent.focusAreasLabel}
                </p>
                <span
                  dir="ltr"
                  className="font-mono text-[10px] tracking-widest text-muted-foreground"
                >
                  NODE // 0{aboutContent.focusAreas.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {aboutContent.focusAreas.map((area, idx) => {
                  const isActive = effectiveIndex === idx;
                  const isSelected = selectedIndex === idx;
                  return (
                    <button
                      key={area}
                      type="button"
                      aria-pressed={isSelected}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onFocus={() => setHoveredIndex(idx)}
                      onBlur={() => setHoveredIndex(null)}
                      onClick={() =>
                        setSelectedIndex((prev) => (prev === idx ? null : idx))
                      }
                      className={cn(
                        'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'border-primary/60 bg-primary-soft text-primary shadow-[0_0_20px_-10px_var(--primary)]'
                          : 'border-border bg-background/60 text-foreground hover:border-border-strong'
                      )}
                    >
                      <span
                        className={cn(
                          'h-1.5 w-1.5 rounded-full transition-colors',
                          isActive ? 'bg-primary' : 'bg-muted-foreground/50'
                        )}
                        aria-hidden="true"
                      />
                      <span>{area}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive 3D Network Core Viewport */}
          <div className="glass-panel holo-border relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-border p-5 lg:col-span-5">
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span
                dir="ltr"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-muted-foreground"
              >
                <Orbit className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>SYS.CORE // 3D</span>
              </span>
              <span
                data-testid="about-core-readout"
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-primary"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>{activeFocusLabel}</span>
              </span>
            </div>

            <div className="relative my-2 h-[220px] w-full flex-1 sm:h-[240px]">
              <React.Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center font-mono text-xs text-muted-foreground">
                    3D // CORE
                  </div>
                }
              >
                <LazyNetworkCore3D
                  focusAreas={aboutContent.focusAreas}
                  activeIndex={effectiveIndex}
                  onSelectIndex={setSelectedIndex}
                  ariaLabel={
                    language === 'fa'
                      ? 'مدل سه‌بعدی هسته شبکه و حوزه‌های تمرکز'
                      : 'Interactive 3D network core showing infrastructure focus areas'
                  }
                />
              </React.Suspense>
            </div>
          </div>

          {/* Bottom 3-Up At-a-Glance Tilt Bento Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-12">
            {aboutContent.atAGlance.map((item, idx) => {
              const Icon = GLANCE_ICONS[idx % GLANCE_ICONS.length];
              return (
                <TiltCard3D
                  key={item.label}
                  as="article"
                  glowAccent={idx === 1 ? 'secondary' : 'primary'}
                  className="glass-panel rounded-2xl border border-border p-5 transition-colors duration-200 hover:border-border-strong"
                >
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground/80 tabular-nums">
                        {glanceCodes[idx]}
                      </span>
                    </div>
                    <div>
                      <p className="font-mono text-xs text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold leading-snug text-foreground">
                        {item.value}
                      </p>
                    </div>
                  </div>
                </TiltCard3D>
              );
            })}
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
