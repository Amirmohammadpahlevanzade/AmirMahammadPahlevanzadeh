import { ArrowUp } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { cn } from '@/lib/utils';

interface FooterProps {
  name?: string;
  builtWithLabel?: string;
  backToTopLabel?: string;
  copyrightSuffix?: string;
}

/**
 * Oversized editorial Awwwards-style footer featuring monumental display
 * typography, status telemetry strip, and tactile back-to-top anchor.
 */
export function Footer({
  name = 'Amir Pahlevanzadeh',
  builtWithLabel = 'Built with React',
  backToTopLabel = 'Back to top',
  copyrightSuffix = 'All rights reserved.',
}: FooterProps) {
  const { isRtl } = useLanguage();
  const currentYear = new Date().getFullYear();
  const displayName = name.trim();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface/70 backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 start-1/2 h-56 w-[640px] -translate-x-1/2 rounded-full bg-primary-soft blur-3xl rtl:translate-x-1/2"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        {/* Oversized Editorial Signature */}
        <div className="border-b border-border pb-10">
          <div className="mb-4 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
              <span dir="ltr">SYS.EOF // PORTFOLIO</span>
            </span>
            <span>{builtWithLabel}</span>
          </div>

          <p
            data-testid="footer-signature"
            className={cn(
              'select-none bg-gradient-to-br from-foreground via-foreground/85 to-primary bg-clip-text font-display text-[clamp(2.2rem,7.2vw,5.25rem)] font-extrabold tracking-tight text-transparent',
              isRtl ? 'leading-[1.25]' : 'leading-[0.95]'
            )}
          >
            {displayName}
          </p>
        </div>

        {/* Lower Telemetry & Back-to-Top Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} {displayName}. {copyrightSuffix}
          </p>

          <a
            href="#top"
            className="group inline-flex items-center gap-2 rounded-full border border-border-strong bg-background/80 px-4 py-2 text-xs font-medium text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-[0_8px_24px_-12px_var(--primary)] whitespace-nowrap"
          >
            <span>{backToTopLabel}</span>
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
