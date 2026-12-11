import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { cn } from '@/lib/utils';

interface ScrollProgressTraceProps {
  isRtl: boolean;
}

/**
 * Scroll-linked fiber-optic progress trace pinned at the top viewport edge.
 * Respects RTL direction and disables spring interpolation under reduced motion.
 */
export function ScrollProgressTrace({ isRtl }: ScrollProgressTraceProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      data-testid="scroll-progress-trace"
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <motion.div
        style={prefersReducedMotion ? { scaleX: 1 } : { scaleX }}
        className={cn(
          'h-full w-full bg-gradient-to-r from-primary via-secondary to-primary shadow-[0_0_12px_var(--primary)]',
          isRtl ? 'origin-right' : 'origin-left'
        )}
      />
    </div>
  );
}
