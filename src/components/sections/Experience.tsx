import * as React from 'react';
import { Building2, Calendar, MapPin } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getExperienceContent } from '@/content/experience';
import { cn } from '@/lib/utils';

function formatNodeIndex(index: number, language: 'en' | 'fa'): string {
  const num = index + 1;
  if (language === 'fa') {
    const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const localized = String(num)
      .padStart(2, '0')
      .replace(/\d/g, (digit) => persianDigits[Number(digit)] ?? digit);
    return `NODE // ${localized}`;
  }
  return `NODE // ${String(num).padStart(2, '0')}`;
}

/**
 * Experience section presenting work history along a scroll-driven 3D
 * packet-trace timeline with TiltCard3D modules driven strictly by /content/experience.ts.
 */
export function Experience() {
  const { language } = useLanguage();
  const experienceContent = getExperienceContent(language);
  const prefersReducedMotion = useReducedMotion();
  const timelineRef = React.useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const packetTop = useTransform(smoothProgress, [0, 1], ['2%', '96%']);

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={experienceContent.sectionIndex}
          label={experienceContent.sectionLabel}
          title={experienceContent.sectionTitle}
          description={experienceContent.sectionDescription}
          headingId="experience-heading"
        />

        <div ref={timelineRef} className="relative ps-7 sm:ps-10">
          {/* Base timeline rail */}
          <div
            className="absolute bottom-2 start-[8px] top-2 w-px bg-border-strong sm:start-[11px]"
            aria-hidden="true"
          />

          {/* Scroll-driven glowing packet-trace beam */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? { scaleY: 1 }
                : { scaleY: smoothProgress }
            }
            className="absolute bottom-2 start-[8px] top-2 w-px origin-top bg-gradient-to-b from-primary via-secondary to-primary shadow-[0_0_12px_var(--primary)] sm:start-[11px]"
          />

          {/* Traveling light packet along the spine */}
          {!prefersReducedMotion && (
            <motion.span
              aria-hidden="true"
              style={{ top: packetTop }}
              className="pointer-events-none absolute start-[5px] z-10 h-2 w-2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_14px_3px_var(--primary)] sm:start-[8px]"
            />
          )}

          <ol className="space-y-8">
            {experienceContent.entries.map((entry, idx) => {
              const metadataParts = [
                entry.employmentType,
                entry.workMode,
              ].filter((part): part is string => Boolean(part));

              return (
                <li key={entry.id} className="relative">
                  {/* Timeline node marker with sonar ring for active role */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -start-7 top-7 flex h-4 w-4 items-center justify-center rounded-full border bg-background sm:-start-10 sm:h-6 sm:w-6',
                      entry.isCurrent
                        ? 'border-primary shadow-[0_0_16px_-2px_var(--primary)]'
                        : 'border-border-strong'
                    )}
                  >
                    {entry.isCurrent && !prefersReducedMotion ? (
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
                    ) : null}
                    <span
                      className={cn(
                        'relative h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2',
                        entry.isCurrent
                          ? 'bg-primary'
                          : 'bg-muted-foreground/60'
                      )}
                    />
                  </span>

                  <FadeIn delay={idx * 0.06} yOffset={14}>
                    <TiltCard3D
                      as="article"
                      maxTiltDeg={4}
                      glowAccent={entry.isCurrent ? 'primary' : 'secondary'}
                      className={cn(
                        'glass-panel holo-border rounded-2xl border p-6 transition-colors duration-200 sm:p-7',
                        entry.isCurrent
                          ? 'border-primary/35 hover:border-primary/60'
                          : 'border-border hover:border-border-strong'
                      )}
                    >
                      {/* Top Telemetry Bar: Node Index & Period */}
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3.5">
                        <span
                          dir="ltr"
                          className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-wider text-primary tabular-nums"
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-xs',
                              entry.isCurrent ? 'bg-primary' : 'bg-secondary'
                            )}
                            aria-hidden="true"
                          />
                          <span>{formatNodeIndex(idx, language)}</span>
                        </span>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-muted-foreground tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="h-3.5 w-3.5 text-muted-foreground/80"
                              aria-hidden="true"
                            />
                            <span>{entry.period}</span>
                          </span>

                          {entry.duration ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-border-strong"
                              >
                                &middot;
                              </span>
                              <span>{entry.duration}</span>
                            </>
                          ) : null}

                          {entry.isCurrent ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft px-2.5 py-0.5 text-[11px] font-medium text-primary">
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-primary"
                                aria-hidden="true"
                              />
                              <span>{experienceContent.currentBadgeLabel}</span>
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {/* Role & Organization Metadata */}
                      <div className="space-y-2">
                        <h3 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
                          {entry.role}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-elevated/80 px-2.5 py-0.5 font-medium text-foreground">
                            <Building2
                              className="h-3.5 w-3.5 text-primary"
                              aria-hidden="true"
                            />
                            <span>{entry.company}</span>
                          </span>

                          {metadataParts.length > 0 ? (
                            <span>{metadataParts.join(' · ')}</span>
                          ) : null}

                          {entry.location ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="text-border-strong"
                              >
                                &middot;
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin
                                  className="h-3.5 w-3.5 text-muted-foreground/80"
                                  aria-hidden="true"
                                />
                                <span>{entry.location}</span>
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      {/* Optional description */}
                      {entry.description ? (
                        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-foreground/85 sm:text-[0.9375rem]">
                          {entry.description}
                        </p>
                      ) : null}

                      {/* Optional highlights list */}
                      {entry.highlights && entry.highlights.length > 0 ? (
                        <ul className="mt-3.5 max-w-3xl space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                          {entry.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 transition-colors hover:text-foreground"
                            >
                              <span
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/80"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {/* Skills list */}
                      {entry.skills.length > 0 ? (
                        <ul
                          aria-label={`${experienceContent.skillsUsedLabelPrefix} ${entry.company}`}
                          className="mt-5 flex flex-wrap gap-2 border-t border-border/80 pt-4"
                        >
                          {entry.skills.map((skill) => (
                            <li
                              key={skill}
                              className="rounded-lg border border-border bg-background/70 px-3 py-1 font-mono text-xs text-foreground transition-colors hover:border-primary/45 hover:text-primary"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </TiltCard3D>
                  </FadeIn>
                </li>
              );
            })}
          </ol>
        </div>
      </FadeIn>
    </section>
  );
}
