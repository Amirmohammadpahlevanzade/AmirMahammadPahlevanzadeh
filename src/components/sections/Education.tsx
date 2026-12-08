import { Calendar, GraduationCap } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { educationContent } from '@/content/education';

/**
 * Education section presenting university degrees from /content/education.ts.
 */
export function Education() {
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
              <article className="flex w-full flex-col justify-between rounded-xl border border-border bg-surface/80 p-6 backdrop-blur-xs transition-colors duration-200 hover:border-border-strong">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-primary"
                      aria-hidden="true"
                    >
                      <GraduationCap className="h-4 w-4" />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar
                          className="h-3.5 w-3.5 text-muted-foreground/80"
                          aria-hidden="true"
                        />
                        <span>{entry.period}</span>
                      </span>
                      <span aria-hidden="true" className="text-border-strong">
                        &middot;
                      </span>
                      <span
                        className={
                          entry.inProgress
                            ? 'font-medium text-primary'
                            : 'text-muted-foreground'
                        }
                      >
                        {entry.inProgress
                          ? educationContent.inProgressLabel
                          : educationContent.completedLabel}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-foreground">
                    {entry.degree}, {entry.field}
                  </h3>
                </div>

                <p className="mt-3 border-t border-border pt-3.5 text-sm font-medium text-muted-foreground">
                  {entry.institution}
                </p>
              </article>
            </FadeIn>
          ))}
        </div>
      </FadeIn>
    </section>
  );
}
