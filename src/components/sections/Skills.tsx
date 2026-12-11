import * as React from 'react';
import { Cpu, Network, Server, Wrench } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getSkillsContent, type SkillGroupIconName } from '@/content/skills';
import { cn } from '@/lib/utils';

const LazySkillsConstellation3D = React.lazy(
  () => import('@/components/three/SkillsConstellation3D')
);

const GROUP_ICONS: Record<SkillGroupIconName, typeof Server> = {
  server: Server,
  network: Network,
  wrench: Wrench,
};

/**
 * Skills section pairing an interactive Three.js 3D topology constellation
 * with synchronized cluster filter tabs and a 3-up TiltCard3D capability matrix.
 */
export function Skills() {
  const { language } = useLanguage();
  const skillsContent = getSkillsContent(language);
  const prefersReducedMotion = useReducedMotion();
  const [activeClusterId, setActiveClusterId] = React.useState<string | null>(
    null
  );

  const allLabel = language === 'fa' ? 'همه' : 'All';
  const clusters = React.useMemo(
    () =>
      skillsContent.groups.map((group) => ({
        id: group.id,
        title: group.title,
        skillCount: group.skills.length,
      })),
    [skillsContent.groups]
  );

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

        {/* Upper Interactive 3D Constellation Viewport */}
        <div className="glass-panel holo-border mb-8 overflow-hidden rounded-2xl border border-border">
          <div className="flex flex-col justify-between gap-3 border-b border-border/80 px-5 py-3.5 sm:flex-row sm:items-center">
            <span
              dir="ltr"
              className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-muted-foreground"
            >
              <Cpu className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>SYS.MATRIX // 3D CONSTELLATION</span>
            </span>

            {/* Synchronized Cluster Selector Tabs */}
            <div
              role="group"
              aria-label={skillsContent.sectionTitle}
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                aria-pressed={activeClusterId === null}
                onClick={() => setActiveClusterId(null)}
                className={cn(
                  'relative rounded-full px-3 py-1 text-xs font-medium transition-colors',
                  activeClusterId === null
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {activeClusterId === null && (
                  <motion.span
                    layoutId={
                      prefersReducedMotion ? undefined : 'skills-cluster-pill'
                    }
                    className="absolute inset-0 -z-10 rounded-full border border-primary/35 bg-primary-soft"
                    aria-hidden="true"
                  />
                )}
                <span>{allLabel}</span>
              </button>

              {skillsContent.groups.map((group) => {
                const isSelected = activeClusterId === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setActiveClusterId((prev) =>
                        prev === group.id ? null : group.id
                      )
                    }
                    className={cn(
                      'relative rounded-full px-3 py-1 text-xs font-medium transition-colors',
                      isSelected
                        ? 'text-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={
                          prefersReducedMotion
                            ? undefined
                            : 'skills-cluster-pill'
                        }
                        className="absolute inset-0 -z-10 rounded-full border border-primary/35 bg-primary-soft"
                        aria-hidden="true"
                      />
                    )}
                    <span>{group.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative h-[190px] w-full sm:h-[230px]">
            <React.Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-muted-foreground">
                  3D // CONSTELLATION
                </div>
              }
            >
              <LazySkillsConstellation3D
                clusters={clusters}
                activeClusterId={activeClusterId}
                onSelectCluster={setActiveClusterId}
                ariaLabel={
                  language === 'fa'
                    ? 'منظومه سه‌بعدی مهارت‌های شبکه و زیرساخت'
                    : '3D skills topology constellation'
                }
              />
            </React.Suspense>
          </div>
        </div>

        {/* Synchronized 3-Up Bento Skill Matrix */}
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {skillsContent.groups.map((group, idx) => {
            const Icon = GROUP_ICONS[group.icon];
            const isHighlighted =
              activeClusterId === null || activeClusterId === group.id;
            const isFocused = activeClusterId === group.id;

            return (
              <FadeIn
                key={group.id}
                delay={idx * 0.06}
                yOffset={12}
                className="flex"
              >
                <TiltCard3D
                  as="article"
                  data-active={isFocused ? 'true' : 'false'}
                  glowAccent={idx === 1 ? 'secondary' : 'primary'}
                  className={cn(
                    'glass-panel holo-border w-full rounded-2xl border p-6 transition-all duration-300',
                    isFocused
                      ? 'border-primary/60 shadow-[0_0_28px_-14px_var(--primary)]'
                      : isHighlighted
                        ? 'border-border hover:border-border-strong'
                        : 'border-border/60 opacity-55 hover:opacity-90'
                  )}
                >
                  <div className="flex h-full flex-col">
                    <div className="flex items-center justify-between gap-3 border-b border-border/80 pb-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-surface-elevated transition-colors',
                            isFocused
                              ? 'border-primary/50 text-primary'
                              : 'border-border text-primary'
                          )}
                          aria-hidden="true"
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="font-display text-base font-semibold tracking-tight text-foreground">
                          {group.title}
                        </h3>
                      </div>

                      <span
                        dir="ltr"
                        className="font-mono text-[11px] text-muted-foreground tabular-nums"
                      >
                        {String(group.skills.length).padStart(2, '0')}
                      </span>
                    </div>

                    <ul className="mt-4 flex flex-1 flex-col gap-2.5">
                      {group.skills.map((skill) => (
                        <li
                          key={skill}
                          className="flex items-center gap-2.5 rounded-lg border border-border/80 bg-background/65 px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:border-primary/45"
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 shrink-0 rounded-xs',
                              idx === 1 ? 'bg-secondary/85' : 'bg-primary/85'
                            )}
                            aria-hidden="true"
                          />
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </TiltCard3D>
              </FadeIn>
            );
          })}
        </div>
      </FadeIn>
    </section>
  );
}
