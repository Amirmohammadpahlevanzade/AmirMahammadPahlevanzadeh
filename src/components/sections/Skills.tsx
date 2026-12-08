import { Network, Server, Wrench } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { skillsContent, type SkillGroupIconName } from '@/content/skills';

const GROUP_ICONS: Record<SkillGroupIconName, typeof Server> = {
  server: Server,
  network: Network,
  wrench: Wrench,
};

/**
 * Skills section presenting the 8 verified capabilities across 3 structured groups.
 * Intentionally omits arbitrary progress bars or percentage claims.
 */
export function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={skillsContent.sectionIndex}
          label={skillsContent.sectionLabel}
          title={skillsContent.sectionTitle}
          description={skillsContent.sectionDescription}
          headingId="skills-heading"
        />

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {skillsContent.groups.map((group, idx) => {
            const Icon = GROUP_ICONS[group.icon];

            return (
              <FadeIn
                key={group.id}
                delay={idx * 0.06}
                yOffset={12}
                className="flex"
              >
                <article className="flex w-full flex-col rounded-xl border border-border bg-surface/80 p-6 backdrop-blur-xs transition-colors duration-200 hover:border-border-strong">
                  <div className="flex items-center gap-3 border-b border-border pb-4">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-primary"
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-base font-semibold tracking-tight text-foreground">
                      {group.title}
                    </h3>
                  </div>

                  <ul className="mt-4 flex flex-1 flex-col gap-2.5">
                    {group.skills.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-center gap-2.5 rounded-lg border border-border/80 bg-background/60 px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:border-border-strong"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-xs bg-primary/80"
                          aria-hidden="true"
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </FadeIn>
            );
          })}
        </div>
      </FadeIn>
    </section>
  );
}
