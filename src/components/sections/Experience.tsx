import { Building2, Calendar, MapPin } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { experienceContent } from '@/content/experience';

/**
 * Experience section presenting work history along an architectural
 * vertical timeline driven strictly by /content/experience.ts.
 */
export function Experience() {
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

        <div className="relative pl-6 sm:pl-8">
          {/* Vertical architectural timeline rail */}
          <div
            className="absolute bottom-2 left-[7px] top-2 w-px bg-border-strong sm:left-[9px]"
            aria-hidden="true"
          />

          <ol className="space-y-8">
            {experienceContent.entries.map((entry, idx) => {
              const metadataParts = [
                entry.employmentType,
                entry.workMode,
              ].filter((part): part is string => Boolean(part));

              return (
                <li key={entry.id} className="relative">
                  {/* Timeline node marker */}
                  <span
                    aria-hidden="true"
                    className={
                      entry.isCurrent
                        ? 'absolute -left-6 top-7 flex h-4 w-4 items-center justify-center rounded-full border border-primary bg-background sm:-left-8 sm:h-5 sm:w-5'
                        : 'absolute -left-6 top-7 flex h-4 w-4 items-center justify-center rounded-full border border-border-strong bg-background sm:-left-8 sm:h-5 sm:w-5'
                    }
                  >
                    <span
                      className={
                        entry.isCurrent
                          ? 'h-1.5 w-1.5 rounded-full bg-primary sm:h-2 sm:w-2'
                          : 'h-1.5 w-1.5 rounded-full bg-muted-foreground/60 sm:h-2 sm:w-2'
                      }
                    />
                  </span>

                  <FadeIn delay={idx * 0.06} yOffset={12}>
                    <article className="rounded-xl border border-border bg-surface/80 p-6 backdrop-blur-xs transition-colors duration-200 hover:border-border-strong">
                      {/* Header: Role, Company & Period */}
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="space-y-1.5">
                          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                            {entry.role}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                              <Building2
                                className="h-3.5 w-3.5 text-primary"
                                aria-hidden="true"
                              />
                              <span>{entry.company}</span>
                            </span>

                            {metadataParts.length > 0 ? (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="text-border-strong"
                                >
                                  &middot;
                                </span>
                                <span>{metadataParts.join(' · ')}</span>
                              </>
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

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground tabular-nums sm:text-right">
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
                            <>
                              <span
                                aria-hidden="true"
                                className="text-border-strong"
                              >
                                &middot;
                              </span>
                              <span className="font-medium text-primary">
                                {experienceContent.currentBadgeLabel}
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      {/* Optional description (rendered strictly when provided) */}
                      {entry.description ? (
                        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                          {entry.description}
                        </p>
                      ) : null}

                      {/* Skills list */}
                      {entry.skills.length > 0 ? (
                        <ul
                          aria-label={`Skills used at ${entry.company}`}
                          className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4"
                        >
                          {entry.skills.map((skill) => (
                            <li
                              key={skill}
                              className="rounded-md border border-border bg-surface-elevated/70 px-2.5 py-1 font-mono text-xs text-foreground"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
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
