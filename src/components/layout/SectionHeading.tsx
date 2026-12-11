import * as React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  /** Section sequence number, e.g. "01" */
  index: string;
  /** Short mono section label, e.g. "About" */
  label: string;
  /** Primary display heading */
  title: string;
  /** Optional concise lead copy */
  description?: string;
  /** Optional heading id for aria-labelledby */
  headingId?: string;
  /** Optional right/end-aligned slot (e.g. telemetry counter or filter hint) */
  aside?: React.ReactNode;
  className?: string;
}

/**
 * Architectural editorial section heading pairing a micro-framed mono index
 * chip ("01 // About") with an animated hairline rule, large display title,
 * and an optional end-aligned aside slot.
 */
export function SectionHeading({
  index,
  label,
  title,
  description,
  headingId,
  aside,
  className,
}: SectionHeadingProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end',
        className
      )}
    >
      <div className="max-w-2xl space-y-3.5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary-soft px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-primary tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            <span>
              {index} // {label}
            </span>
          </span>
          {prefersReducedMotion ? (
            <span className="h-px w-14 bg-border-strong" aria-hidden="true" />
          ) : (
            <motion.span
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="h-px w-16 origin-left bg-gradient-to-r from-primary/60 to-border-strong rtl:origin-right"
              aria-hidden="true"
            />
          )}
        </div>

        <h2
          id={headingId}
          className="font-display text-[clamp(1.75rem,3.6vw,2.75rem)] font-bold leading-[1.15] tracking-tight text-foreground text-balance"
        >
          {title}
        </h2>

        {description ? (
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
