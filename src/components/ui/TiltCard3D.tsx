import * as React from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { cn } from '@/lib/utils';

type TiltElement = 'div' | 'article' | 'aside' | 'section';

interface TiltCard3DProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
  maxTiltDeg?: number;
  glowAccent?: 'primary' | 'secondary';
  as?: TiltElement;
}

const TILT_SPRING = { stiffness: 220, damping: 24, mass: 0.55 };

/**
 * Hardware-accelerated 3D perspective card with pointer-reactive specular sheen.
 * Automatically disables tilt on touch devices and when prefers-reduced-motion is active.
 */
export function TiltCard3D({
  children,
  className,
  maxTiltDeg = 6,
  glowAccent = 'primary',
  as = 'div',
  onMouseMove,
  onMouseLeave,
  ...rest
}: TiltCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const [canTilt, setCanTilt] = React.useState(false);

  React.useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(pointer: fine)');
    const syncCapability = () => {
      setCanTilt(mediaQuery.matches && !prefersReducedMotion);
    };

    syncCapability();
    mediaQuery.addEventListener?.('change', syncCapability);
    return () => {
      mediaQuery.removeEventListener?.('change', syncCapability);
    };
  }, [prefersReducedMotion]);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlowX = useMotionValue(50);
  const rawGlowY = useMotionValue(50);
  const rawGlowOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);
  const glowX = useSpring(rawGlowX, TILT_SPRING);
  const glowY = useSpring(rawGlowY, TILT_SPRING);
  const glowOpacity = useSpring(rawGlowOpacity, TILT_SPRING);

  const glowColor =
    glowAccent === 'secondary'
      ? 'var(--secondary-soft)'
      : 'var(--primary-soft)';

  const specularBackground = useMotionTemplate`radial-gradient(360px circle at ${glowX}% ${glowY}%, ${glowColor}, transparent 72%)`;

  const handleMouseMove = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      onMouseMove?.(event);
      if (!canTilt) return;

      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));

      rawRotateX.set((0.5 - py) * 2 * maxTiltDeg);
      rawRotateY.set((px - 0.5) * 2 * maxTiltDeg);
      rawGlowX.set(px * 100);
      rawGlowY.set(py * 100);
      rawGlowOpacity.set(1);
    },
    [
      canTilt,
      maxTiltDeg,
      onMouseMove,
      rawGlowOpacity,
      rawGlowX,
      rawGlowY,
      rawRotateX,
      rawRotateY,
    ]
  );

  const handleMouseLeave = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      onMouseLeave?.(event);
      if (!canTilt) return;
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawGlowOpacity.set(0);
    },
    [canTilt, onMouseLeave, rawGlowOpacity, rawRotateX, rawRotateY]
  );

  const MotionTag = motion[as];

  return (
    <MotionTag
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        canTilt
          ? {
              transformPerspective: 1000,
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={cn('relative overflow-hidden', className)}
      {...(rest as Record<string, unknown>)}
    >
      {canTilt ? (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background: specularBackground,
            opacity: glowOpacity,
          }}
        />
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
    </MotionTag>
  );
}
