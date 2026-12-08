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
  className?: string;
}

/**
 * Consistent editorial section heading pairing a mono index label ("01 / About")
 * with a crisp display heading and subtle hairline rule.
 */
export function SectionHeading({
  index,
  label,
  title,
  description,
  headingId,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-10 max-w-2xl space-y-3', className)}>
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs font-medium tracking-wider text-primary tabular-nums">
          {index} / {label}
        </span>
        <span
          className="h-px w-10 bg-border-strong"
          aria-hidden="true"
        />
      </div>
      <h2
        id={headingId}
        className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl text-balance"
      >
        {title}
      </h2>
      {description ? (
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
