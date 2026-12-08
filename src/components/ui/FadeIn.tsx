
import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface FadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Offset along Y axis in pixels */
  yOffset?: number;
}

/**
 * Subtle scroll-triggered fade/slide entrance animation.
 * Animates only compositor properties (opacity, transform) and disables motion
 * automatically when prefers-reduced-motion is enabled.
 */
export function FadeIn({
  children,
  className,
  delay = 0,
  yOffset = 14,
}: FadeInProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
