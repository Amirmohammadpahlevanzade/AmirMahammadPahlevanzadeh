import { ArrowUp } from 'lucide-react';

interface FooterProps {
  name?: string;
  builtWithLabel?: string;
  backToTopLabel?: string;
  copyrightSuffix?: string;
}

/**
 * Minimal, understated footer with name, copyright, back-to-top anchor,
 * and quiet framework attribution.
 */
export function Footer({
  name = 'Amir Pahlevanzadeh',
  builtWithLabel = 'Built with React',
  backToTopLabel = 'Back to top',
  copyrightSuffix = 'All rights reserved.',
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold tracking-tight text-foreground">
            {name}
          </p>
          <p className="text-xs text-muted-foreground">
            &copy; {currentYear} {name}. {copyrightSuffix}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <span className="font-mono text-xs text-muted-foreground">
            {builtWithLabel}
          </span>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-primary whitespace-nowrap"
          >
            <span>{backToTopLabel}</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
