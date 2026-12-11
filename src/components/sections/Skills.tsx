import * as React from 'react';
import { Layers, Network, Server, Wrench, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getSkillsContent, type SkillGroupIconName } from '@/content/skills';
import { cn } from '@/lib/utils';

const LazyInfrastructureStack3D = React.lazy(
  () => import('@/components/three/InfrastructureStack3D')
);

const GROUP_ICONS: Record<SkillGroupIconName, typeof Server> = {
  server: Server,
  network: Network,
  wrench: Wrench,
};

const TIER_CODES = ['L1', 'L2', 'L3'] as const;
const TIER_CODES_FA = ['لایه ۱', 'لایه ۲', 'لایه ۳'] as const;
const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

function formatCount(count: number, isFa: boolean): string {
  const padded = String(count).padStart(2, '0');
  if (!isFa) return padded;
  return padded.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/**
 * Skills section implementing an asymmetric 12-column Interactive 3-Tier
 * Infrastructure Stack Explorer pairing a 3D GLSL SDF plate stack with
 * synchronized horizontal Bento capability tier cards.
 */
export function Skills() {
  const { language } = useLanguage();
  const skillsContent = getSkillsContent(language);
  const prefersReducedMotion = useReducedMotion();

  const [activeLayerId, setActiveLayerId] = React.useState<string | null>(null);
  const [hoveredLayerId, setHoveredLayerId] = React.useState<string | null>(
    null
  );

  const isFa = language === 'fa';
  const allLabel = isFa ? 'همه' : 'All';
  const idleReadoutLabel = isFa ? '۳ لایه فعال' : '3 Tiers Active';
  const tierLabels = isFa ? TIER_CODES_FA : TIER_CODES;

  const stackLayers = React.useMemo(
    () =>
      skillsContent.groups.map((group, idx) => ({
        id: group.id,
        title: group.title,
        code: TIER_CODES[idx] ?? `L${idx + 1}`,
        skillCount: group.skills.length,
      })),
    [skillsContent.groups]
  );

  const inspectedLayerId = hoveredLayerId ?? activeLayerId;
  const inspectedIndex = stackLayers.findIndex(
    (layer) => layer.id === inspectedLayerId
  );
  const inspectedLayer =
    inspectedIndex >= 0 ? stackLayers[inspectedIndex] : null;

  const toggleLayerSelection = React.useCallback((id: string) => {
    setActiveLayerId((prev) => (prev === id ? null : id));
  }, []);

  const handleClearSelection = React.useCallback(() => {
    setActiveLayerId(null);
  }, []);

  const filterPills = (
    <div
      role="group"
      aria-label={skillsContent.sectionTitle}
      className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-surface-elevated/70 p-1 backdrop-blur-sm sm:rounded-full"
    >
      <button
        type="button"
        aria-pressed={activeLayerId === null}
        onClick={handleClearSelection}
        className={cn(
          'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
          activeLayerId === null
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        {activeLayerId === null && (
          <motion.span
            layoutId={prefersReducedMotion ? undefined : 'skills-stack-pill'}
            className="absolute inset-0 -z-10 rounded-full border border-primary/35 bg-primary-soft"
            aria-hidden="true"
          />
        )}
        <span>{allLabel}</span>
      </button>

      {skillsContent.groups.map((group) => {
        const isSelected = activeLayerId === group.id;
        return (
          <button
            key={group.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => toggleLayerSelection(group.id)}
            className={cn(
              'relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
              isSelected
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {isSelected && (
              <motion.span
                layoutId={
                  prefersReducedMotion ? undefined : 'skills-stack-pill'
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
          aside={filterPills}
        />

        {/* 12-Col Asymmetric Infrastructure Stack Explorer */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left / Start: Sticky 3D Tier Stack Viewport */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="glass-panel holo-border overflow-hidden rounded-2xl border border-border">
              {/* Top Diagnostic Bar */}
              <div className="flex items-center justify-between gap-2 border-b border-border/80 px-4 py-3 sm:px-5">
                <span
                  dir="ltr"
                  className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] tracking-wider text-muted-foreground"
                >
                  <Layers
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <span>SYS.STACK // 3D</span>
                </span>

                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    data-testid="stack-active-readout"
                    className={cn(
                      'inline-flex max-w-[200px] items-center gap-1.5 truncate rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors sm:max-w-[240px]',
                      inspectedLayer
                        ? 'border-primary/40 bg-primary-soft text-primary'
                        : 'border-border bg-surface-elevated/80 text-muted-foreground'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 shrink-0 rounded-full',
                        inspectedLayer ? 'bg-primary' : 'bg-secondary'
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {inspectedLayer
                        ? `${tierLabels[inspectedIndex]} · ${inspectedLayer.title}`
                        : idleReadoutLabel}
                    </span>
                  </span>

                  {activeLayerId !== null && (
                    <button
                      type="button"
                      onClick={handleClearSelection}
                      aria-label={isFa ? 'پاک کردن انتخاب لایه' : 'Reset layer'}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface-elevated/80 text-muted-foreground transition-colors hover:border-primary/45 hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* 3D SDF Layer Stack Viewport */}
              <div className="relative h-[290px] w-full sm:h-[340px] lg:h-[400px]">
                <React.Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center font-mono text-xs text-muted-foreground">
                      SYS.STACK // 3D TIERS
                    </div>
                  }
                >
                  <LazyInfrastructureStack3D
                    layers={stackLayers}
                    activeLayerId={activeLayerId}
                    hoveredLayerId={hoveredLayerId}
                    onSelectLayer={setActiveLayerId}
                    onHoverLayer={setHoveredLayerId}
                    ariaLabel={
                      isFa
                        ? 'پشته سه‌بعدی زیرساخت در سه لایه تخصصی'
                        : '3D infrastructure stack explorer across three capability tiers'
                    }
                  />
                </React.Suspense>
              </div>

              {/* Bottom 3-Tier Interactive Legend (aligned L1 -> L2 -> L3) */}
              <div className="grid grid-cols-3 divide-x divide-border/75 border-t border-border/80 bg-background/50">
                {skillsContent.groups.map((group, idx) => {
                  const isSelected = activeLayerId === group.id;
                  const isHovered = hoveredLayerId === group.id;
                  const accentClass =
                    idx === 1 ? 'text-secondary' : 'text-primary';

                  return (
                    <button
                      key={group.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleLayerSelection(group.id)}
                      onMouseEnter={() => setHoveredLayerId(group.id)}
                      onMouseLeave={() =>
                        setHoveredLayerId((prev) =>
                          prev === group.id ? null : prev
                        )
                      }
                      onFocus={() => setHoveredLayerId(group.id)}
                      onBlur={() =>
                        setHoveredLayerId((prev) =>
                          prev === group.id ? null : prev
                        )
                      }
                      className={cn(
                        'flex flex-col items-start gap-1 px-3 py-2.5 text-start transition-colors hover:bg-surface-elevated/80 sm:px-3.5',
                        (isSelected || isHovered) && 'bg-primary-soft/60'
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span
                          className={cn(
                            'font-mono text-[10px] font-semibold tracking-wider',
                            isSelected || isHovered
                              ? accentClass
                              : 'text-muted-foreground'
                          )}
                        >
                          {tierLabels[idx]}
                        </span>
                        <span
                          dir={isFa ? undefined : 'ltr'}
                          className="font-mono text-[10px] text-muted-foreground tabular-nums"
                        >
                          {formatCount(group.skills.length, isFa)}
                        </span>
                      </div>
                      <span className="line-clamp-1 text-[11px] font-medium text-foreground">
                        {group.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right / End: 3 Stacked Horizontal Bento Tier Cards (L1 -> L2 -> L3) */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            {skillsContent.groups.map((group, idx) => {
              const Icon = GROUP_ICONS[group.icon];
              const isFocused = activeLayerId === group.id;
              const isHovered = hoveredLayerId === group.id;
              const isHighlighted = isFocused || isHovered;
              const hasActiveFilter = activeLayerId !== null;
              const isDimmed = hasActiveFilter && !isFocused && !isHovered;

              return (
                <FadeIn
                  key={group.id}
                  delay={idx * 0.06}
                  yOffset={12}
                  className="w-full"
                >
                  <TiltCard3D
                    as="article"
                    data-active={isFocused ? 'true' : 'false'}
                    data-highlighted={isHighlighted ? 'true' : 'false'}
                    glowAccent={idx === 1 ? 'secondary' : 'primary'}
                    onMouseEnter={() => setHoveredLayerId(group.id)}
                    onMouseLeave={() =>
                      setHoveredLayerId((prev) =>
                        prev === group.id ? null : prev
                      )
                    }
                    className={cn(
                      'glass-panel holo-border w-full rounded-2xl border p-5 transition-all duration-300 sm:p-6',
                      isFocused
                        ? idx === 1
                          ? 'border-secondary/65 shadow-[0_0_28px_-14px_var(--secondary)]'
                          : 'border-primary/65 shadow-[0_0_28px_-14px_var(--primary)]'
                        : isHovered
                          ? 'border-primary/45 bg-surface-elevated/45'
                          : isDimmed
                            ? 'border-border/60 opacity-55 hover:opacity-90'
                            : 'border-border hover:border-border-strong'
                    )}
                  >
                    <div className="flex h-full flex-col gap-4">
                      {/* Tier Header Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider',
                              isHighlighted
                                ? idx === 1
                                  ? 'border-secondary/45 bg-secondary-soft text-secondary'
                                  : 'border-primary/45 bg-primary-soft text-primary'
                                : 'border-border bg-surface-elevated text-muted-foreground'
                            )}
                          >
                            {tierLabels[idx]}
                          </span>

                          <div
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-surface-elevated transition-colors',
                              isHighlighted
                                ? idx === 1
                                  ? 'border-secondary/45 text-secondary'
                                  : 'border-primary/45 text-primary'
                                : 'border-border text-primary'
                            )}
                            aria-hidden="true"
                          >
                            <Icon className="h-4 w-4" />
                          </div>

                          <h3 className="font-display text-base font-semibold tracking-tight text-foreground sm:text-lg">
                            {group.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            dir={isFa ? undefined : 'ltr'}
                            className="rounded-full border border-border/80 bg-background/60 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums"
                          >
                            {`${formatCount(group.skills.length, isFa)} ${isFa ? 'مهارت' : 'SKILLS'}`}
                          </span>

                          <button
                            type="button"
                            aria-pressed={isFocused}
                            aria-label={
                              isFa
                                ? `تمرکز روی لایه ${group.title}`
                                : `Focus tier ${group.title}`
                            }
                            onClick={() => toggleLayerSelection(group.id)}
                            onFocus={() => setHoveredLayerId(group.id)}
                            onBlur={() =>
                              setHoveredLayerId((prev) =>
                                prev === group.id ? null : prev
                              )
                            }
                            className={cn(
                              'rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                              isFocused
                                ? idx === 1
                                  ? 'border-secondary/50 bg-secondary-soft text-secondary'
                                  : 'border-primary/50 bg-primary-soft text-primary'
                                : 'border-border bg-surface-elevated/70 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                            )}
                          >
                            {isFocused
                              ? isFa
                                ? 'متمرکز'
                                : 'Focused'
                              : isFa
                                ? 'تمرکز'
                                : 'Focus'}
                          </button>
                        </div>
                      </div>

                      {/* Skill Chips Matrix */}
                      <ul className="flex flex-wrap gap-2">
                        {group.skills.map((skill) => (
                          <li
                            key={skill}
                            className={cn(
                              'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium text-foreground transition-colors duration-150',
                              isHighlighted
                                ? idx === 1
                                  ? 'border-secondary/35 bg-background/85'
                                  : 'border-primary/35 bg-background/85'
                                : 'border-border/80 bg-background/65 hover:border-primary/45'
                            )}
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
        </div>
      </FadeIn>
    </section>
  );
}
