import { Calendar, GraduationCap } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getEducationContent } from '@/content/education';
import { cn } from '@/lib/utils';

function IsometricChamberWatermark() {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-4 -end-4 h-36 w-36 text-primary/10"
      fill="none"
    >
      <polygon
        points="60,12 104,36 104,84 60,108 16,84 16,36"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <polyline
        points="16,36 60,60 104,36"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line x1="60" y1="60" x2="60" y2="108" stroke="currentColor" strokeWidth="1.2" />
      <polygon
        points="60,28 88,44 88,76 60,92 32,76 32,44"
        stroke="currentColor"
        strokeDasharray="3 3"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Education section presenting university degrees as dual 3D-tilted
 * architectural chambers with isometric wireframe watermarks.
 */
export function Education() {
  const { language } = useLanguage();
  const educationContent = getEducationContent(language);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={educationContent.sectionIndex}
          label={educationContent.sectionLabel}
          title={educationContent.sectionTitle}
          description={educationContent.sectionDescription}
          headingId="education-heading"
        />

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {educationContent.entries.map((entry, idx) => (
            <FadeIn
              key={entry.id}
              delay={idx * 0.06}
              yOffset={12}
              className="flex"
            >
              <TiltCard3D
                as="article"
                maxTiltDeg={5}
                glowAccent={entry.inProgress ? 'primary' : 'secondary'}
                className={cn(
                  'glass-panel holo-border flex w-full flex-col justify-between rounded-2xl border p-6 transition-colors duration-200 sm:p-7',
                  entry.inProgress
                    ? 'border-primary/35 hover:border-primary/60'
                    : 'border-border hover:border-border-strong'
                )}
              >
                <IsometricChamberWatermark />

                <div className="relative z-10 flex h-full flex-col justify-between">
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2 border-b border-border/80 pb-3.5">
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-medium tracking-wider text-primary tabular-nums"
                      >
                        {`CHAMBER // ${String(idx + 1).padStart(2, '0')}`}
                      </span>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar
                            className="h-3.5 w-3.5 text-muted-foreground/80"
                            aria-hidden="true"
                          />
                          <span>{entry.period}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-primary"
                        aria-hidden="true"
                      >
                        <GraduationCap className="h-5 w-5" />
                      </div>

                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium',
                          entry.inProgress
                            ? 'border-primary/35 bg-primary-soft text-primary'
                            : 'border-border bg-background/70 text-muted-foreground'
                        )}
                      >
                        {entry.inProgress ? (
                          <span className="relative flex h-2 w-2" aria-hidden="true">
                            {!prefersReducedMotion && (
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                            )}
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                          </span>
                        ) : null}
                        <span>
                          {entry.inProgress
                            ? educationContent.inProgressLabel
                            : educationContent.completedLabel}
                        </span>
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
                      {entry.degree}
                      {language === 'fa' ? '، ' : ', '}
                      {entry.field}
                    </h3>
                  </div>

                  <p className="mt-5 border-t border-border/80 pt-3.5 text-sm font-medium text-muted-foreground">
                    {entry.institution}
                  </p>
                </div>
              </TiltCard3D>
            </FadeIn>
          ))}
        </div>
      </FadeIn>
    </section>
  );
}
