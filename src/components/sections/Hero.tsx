import * as React from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  Briefcase,
  FileText,
  MapPin,
} from 'lucide-react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { Button } from '@/components/ui/button';
import { HeroTopologyMesh } from '@/components/graphics/HeroTopologyMesh';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { getSiteConfig } from '@/content/site';
import { getAboutContent } from '@/content/about';
import { cn } from '@/lib/utils';

interface HeroProps {
  hasProfilePhoto: boolean;
  hasMobilePhoto?: boolean;
  hasResumeFile: boolean;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Full-bleed dark editorial Hero stage pairing responsive studio portraits
 * with kinetic masked typography, cursor-reactive blue rim lighting,
 * an ambient SVG topology mesh, and a verified NOC telemetry dock.
 */
export function Hero({
  hasProfilePhoto,
  hasMobilePhoto = hasProfilePhoto,
  hasResumeFile,
}: HeroProps) {
  const { language, isRtl } = useLanguage();
  const siteConfig = getSiteConfig(language);
  const aboutContent = getAboutContent(language);
  const { identity, hero, links } = siteConfig;
  const prefersReducedMotion = useReducedMotion();
  const [photoFailed, setPhotoFailed] = React.useState(false);
  const [canTrackPointer, setCanTrackPointer] = React.useState(false);

  const showProfilePhoto =
    hasProfilePhoto && Boolean(links.profilePhoto) && !photoFailed;
  const showMobileSource =
    showProfilePhoto && hasMobilePhoto && Boolean(links.profilePhotoMobile);

  React.useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(pointer: fine)');
    const syncPointerCapability = () => {
      setCanTrackPointer(mediaQuery.matches && !prefersReducedMotion);
    };

    syncPointerCapability();
    mediaQuery.addEventListener?.('change', syncPointerCapability);
    return () => {
      mediaQuery.removeEventListener?.('change', syncPointerCapability);
    };
  }, [prefersReducedMotion]);

  // Normalized cursor coordinates (0..1) smoothed with a spring for 60fps compositor transforms
  const defaultCursorX = isRtl ? 0.28 : 0.72;
  const rawX = useMotionValue(defaultCursorX);
  const rawY = useMotionValue(0.42);

  React.useEffect(() => {
    rawX.set(defaultCursorX);
  }, [defaultCursorX, rawX]);

  const smoothX = useSpring(rawX, { stiffness: 110, damping: 24, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 110, damping: 24, mass: 0.6 });

  const portraitX = useTransform(smoothX, [0, 1], [10, -10]);
  const portraitY = useTransform(smoothY, [0, 1], [6, -6]);
  const meshX = useTransform(smoothX, [0, 1], [-6, 6]);
  const meshY = useTransform(smoothY, [0, 1], [-4, 4]);
  const spotlightPercentX = useTransform(smoothX, (value) => `${(value * 100).toFixed(1)}%`);
  const spotlightPercentY = useTransform(smoothY, (value) => `${(value * 100).toFixed(1)}%`);
  const spotlightBackground = useMotionTemplate`radial-gradient(560px circle at ${spotlightPercentX} ${spotlightPercentY}, rgba(34, 211, 238, 0.16), rgba(59, 130, 246, 0.07) 42%, transparent 74%)`;

  const handleMouseMove = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (!canTrackPointer) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      rawX.set(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
      rawY.set(Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)));
    },
    [canTrackPointer, rawX, rawY]
  );

  const handleMouseLeave = React.useCallback(() => {
    if (!canTrackPointer) return;
    rawX.set(defaultCursorX);
    rawY.set(0.42);
  }, [canTrackPointer, defaultCursorX, rawX, rawY]);

  const fullName = identity.formalName.trim() || identity.name.trim();
  const nameTokens = fullName.split(/\s+/);
  const firstLineName =
    nameTokens.length > 1
      ? nameTokens.slice(0, -1).join(' ')
      : (nameTokens[0] ?? fullName);
  const secondLineName =
    nameTokens.length > 1 ? (nameTokens[nameTokens.length - 1] ?? '') : '';

  return (
    <section
      aria-label={hero.ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative isolate flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden border-b border-border bg-[#040812] text-slate-100 md:min-h-[640px] lg:min-h-[680px] lg:max-h-[880px]"
    >
      {/* Layer 1: Responsive Studio Portrait or Atmospheric Monogram Fallback */}
      {showProfilePhoto ? (
        <motion.div
          aria-hidden={false}
          style={
            canTrackPointer
              ? { x: portraitX, y: portraitY }
              : undefined
          }
          className="pointer-events-none absolute inset-0 -z-30 overflow-hidden md:-inset-2"
        >
          <picture className={cn('block h-full w-full', isRtl && '-scale-x-100')}>
            {showMobileSource ? (
              <source
                media="(max-width: 767px)"
                srcSet={links.profilePhotoMobile}
                type="image/webp"
              />
            ) : null}
            <img
              src={links.profilePhoto}
              alt={hero.portraitAlt}
              loading="eager"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setPhotoFailed(true)}
              className="h-full w-full -translate-y-[14%] object-cover object-[58%_6%] md:translate-y-0 md:scale-[1.02] md:object-[74%_14%] lg:object-[80%_14%]"
            />
          </picture>
          {/* Mobile-only vertical scrim so the upper portrait shines through while foreground copy stays crisp */}
          <div
            aria-hidden="true"
            className="absolute inset-0 md:hidden"
            style={{
              background:
                'linear-gradient(180deg, rgba(4, 8, 18, 0.52) 0%, rgba(4, 8, 18, 0.12) 16%, rgba(4, 8, 18, 0.08) 34%, rgba(4, 8, 18, 0.56) 50%, rgba(4, 8, 18, 0.88) 65%, rgba(4, 8, 18, 0.97) 76%, #040812 84%)',
            }}
          />
        </motion.div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-30 flex items-start justify-center pt-16 sm:pt-20 md:items-center md:justify-end md:pe-[14%] md:pt-0"
        >
          <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-cyan-400/20 bg-radial from-cyan-400/12 via-[#071122] to-transparent sm:h-64 sm:w-64 md:h-72 md:w-72">
            <div className="absolute inset-4 rounded-full border border-dashed border-cyan-400/20" />
            <span className="font-display text-5xl font-bold tracking-tight text-cyan-300 sm:text-6xl">
              {identity.initials}
            </span>
          </div>
        </div>
      )}

      {/* Layer 2: Desktop Directional Scrims for Legibility & Seamless Obsidian Blending */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 hidden md:block"
        style={{
          background: isRtl
            ? 'linear-gradient(270deg, #040812 0%, rgba(4, 8, 18, 0.96) 33%, rgba(4, 8, 18, 0.62) 54%, rgba(4, 8, 18, 0.10) 80%, rgba(4, 8, 18, 0.42) 100%)'
            : 'linear-gradient(90deg, #040812 0%, rgba(4, 8, 18, 0.96) 33%, rgba(4, 8, 18, 0.62) 54%, rgba(4, 8, 18, 0.10) 80%, rgba(4, 8, 18, 0.42) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 hidden h-36 bg-gradient-to-t from-[#040812] via-[#040812]/70 to-transparent md:block"
      />

      {/* Layer 3: Subtle Ambient Network Topology Mesh */}
      <motion.div
        aria-hidden="true"
        style={canTrackPointer ? { x: meshX, y: meshY } : undefined}
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 opacity-70',
          isRtl
            ? '[mask-image:radial-gradient(ellipse_at_72%_48%,black_18%,rgba(0,0,0,0.45)_54%,transparent_84%)]'
            : '[mask-image:radial-gradient(ellipse_at_28%_48%,black_18%,rgba(0,0,0,0.45)_54%,transparent_84%)]'
        )}
      >
        <HeroTopologyMesh className="h-full w-full" mirrored={isRtl} />
      </motion.div>

      {/* Layer 4: Cursor-Reactive Blue Rim Spotlight */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-90"
        style={
          canTrackPointer
            ? { background: spotlightBackground }
            : {
                background: isRtl
                  ? 'radial-gradient(540px circle at 18% 38%, rgba(34, 211, 238, 0.13), rgba(59, 130, 246, 0.05) 45%, transparent 74%)'
                  : 'radial-gradient(540px circle at 82% 38%, rgba(34, 211, 238, 0.13), rgba(59, 130, 246, 0.05) 45%, transparent 74%)',
              }
        }
      />

      {/* Foreground Stage Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 pb-6 pt-5 sm:px-6 sm:pt-7 md:pb-8 md:pt-10 lg:px-8 lg:pb-10 lg:pt-12">
        {/* Top NOC Status Bar */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3 md:mb-0"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#07101f]/85 px-3 py-1 backdrop-blur-md sm:gap-2.5 sm:px-3.5 sm:py-1.5">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!prefersReducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-cyan-300 sm:text-[11px] sm:tracking-[0.14em]">
              <span dir="ltr">{hero.sysNodePrefix}</span>
              <span>{identity.title}</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#07101f]/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 backdrop-blur-md sm:px-3 sm:py-1.5 sm:text-xs">
            <MapPin className="h-3 w-3 text-cyan-400 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span>{identity.location}</span>
          </div>
        </motion.div>

        {/* Main Editorial Headline & Actions */}
        <div className="mt-auto max-w-xl pb-2 pt-28 sm:pt-36 md:my-auto md:py-8 lg:max-w-2xl">
          <h1
            className={cn(
              'font-display font-bold tracking-[-0.03em] text-white',
              isRtl
                ? 'text-[clamp(2.5rem,7.8vw,4.75rem)] leading-[1.22]'
                : 'text-[clamp(2.25rem,7.2vw,4.5rem)] leading-[1.02]'
            )}
          >
            <span className={cn('block overflow-hidden', isRtl ? 'pb-2' : 'pb-1')}>
              <motion.span
                className="block"
                initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.05, ease: EASE_OUT_EXPO }}
              >
                {firstLineName}
              </motion.span>
            </span>
            {secondLineName ? (
              <span className={cn('block overflow-hidden', isRtl ? 'pb-3' : 'pb-1.5')}>
                <motion.span
                  className="block bg-gradient-to-r from-white via-slate-100 to-cyan-200 bg-clip-text text-transparent"
                  initial={prefersReducedMotion ? false : { y: '108%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.14, ease: EASE_OUT_EXPO }}
                >
                  {secondLineName}
                </motion.span>
              </span>
            ) : null}
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT_EXPO }}
            className="mt-4 max-w-lg text-base leading-relaxed text-slate-300 sm:mt-5 sm:text-lg"
          >
            {aboutContent.headlineSummary}
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32, ease: EASE_OUT_EXPO }}
            className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3"
          >
            <Button
              asChild
              size="lg"
              className="bg-cyan-400 font-semibold text-slate-950 shadow-[0_0_28px_-6px_rgba(34,211,238,0.55)] hover:bg-cyan-300 focus-visible:ring-cyan-400 focus-visible:ring-offset-[#040812]"
            >
              <a href={hero.primaryCtaHref}>
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight
                  className={cn('h-4 w-4', isRtl && 'rotate-180')}
                  aria-hidden="true"
                />
              </a>
            </Button>

            <Button
              asChild
              variant="secondary"
              size="lg"
              className="border-white/15 bg-white/[0.05] text-slate-100 backdrop-blur-md hover:border-cyan-400/45 hover:bg-white/[0.1] focus-visible:ring-cyan-400 focus-visible:ring-offset-[#040812]"
            >
              <a href={hero.secondaryCtaHref}>
                <span>{hero.secondaryCtaLabel}</span>
                <ArrowDownRight
                  className={cn('h-4 w-4 text-cyan-300', isRtl && '-scale-x-100')}
                  aria-hidden="true"
                />
              </a>
            </Button>

            {hasResumeFile && links.resumeUrl ? (
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/20 bg-transparent text-slate-100 hover:border-cyan-400/50 hover:bg-white/[0.06] hover:text-white focus-visible:ring-cyan-400 focus-visible:ring-offset-[#040812]"
              >
                <a
                  href={links.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  <span>{hero.resumeLabel}</span>
                </a>
              </Button>
            ) : null}
          </motion.div>
        </div>

        {/* Bottom NOC Telemetry Dock */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38, ease: EASE_OUT_EXPO }}
          className="mt-4 flex flex-col gap-3 rounded-xl border border-white/12 bg-[#07101f]/75 px-4 py-3.5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between lg:px-5"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-slate-400">
              <Briefcase className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>{hero.currentRoleLabel}:</span>
            </span>
            <span className="font-medium text-slate-100">
              {identity.currentRoleBadge}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5 lg:border-t-0 lg:pt-0">
            <ul
              aria-label={hero.telemetryAriaLabel}
              className="flex flex-wrap items-center gap-2"
            >
              {hero.telemetryNodes.map((node) => (
                <li
                  key={node.id}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-300"
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      node.accent === 'primary' ? 'bg-cyan-400' : 'bg-indigo-400'
                    )}
                    aria-hidden="true"
                  />
                  <span>{node.label}</span>
                </li>
              ))}
            </ul>

            <a
              href="#about"
              aria-label={hero.scrollAriaLabel}
              className="hidden items-center gap-1.5 font-mono text-[11px] tracking-wider text-slate-400 transition-colors hover:text-cyan-300 sm:inline-flex"
            >
              <span>{hero.scrollLabel}</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
