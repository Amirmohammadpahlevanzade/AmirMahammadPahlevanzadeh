
import * as React from 'react';
import {
  Award,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type {
  CertificationCategory,
  CertificationEntry,
  CertificationsContent,
} from '@/content/certifications';

export interface HydratedCertificationEntry extends CertificationEntry {
  /** Populated when `/public/certs/<slug>.png` exists */
  previewImagePath?: string;
}

function CertificationPreviewImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [failed, setFailed] = React.useState(false);
  if (failed) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="relative aspect-[4/3] w-full">
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    </div>
  );
}

interface CertificationsExplorerProps {
  entries: HydratedCertificationEntry[];
  categories: CertificationsContent['categories'];
  ui: CertificationsContent['ui'];
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Formats an ISO YYYY-MM-DD string in deterministic Gregorian form without timezone drift.
 */
function formatIsoDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  return DATE_FORMATTER.format(new Date(Date.UTC(year, month - 1, day)));
}

function formatCertificationPeriod(
  entry: CertificationEntry,
  ui: CertificationsContent['ui']
): string | null {
  if (entry.periodStart && entry.periodEnd) {
    return `${formatIsoDate(entry.periodStart)} – ${formatIsoDate(entry.periodEnd)}`;
  }
  if (entry.singleDate) {
    const formatted = formatIsoDate(entry.singleDate);
    return entry.isSingleDay
      ? `${formatted} (${ui.singleDayLabel})`
      : formatted;
  }
  return null;
}

function CopyCredentialButton({
  credentialId,
  copyLabel,
  copiedLabel,
}: {
  credentialId: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timeoutId = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeoutId);
  }, [copied]);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(credentialId);
      setCopied(true);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = credentialId;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : `${copyLabel}: ${credentialId}`}
      title={copied ? copiedLabel : copyLabel}
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 font-mono text-[11px] font-medium transition-colors duration-150 cursor-pointer',
        copied
          ? 'bg-primary-soft text-primary'
          : 'text-muted-foreground hover:bg-surface hover:text-foreground'
      )}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Copy</span>
        </>
      )}
    </button>
  );
}

function CertificationCard({
  entry,
  ui,
  onSelect,
}: {
  entry: HydratedCertificationEntry;
  ui: CertificationsContent['ui'];
  onSelect: (entry: HydratedCertificationEntry) => void;
}) {
  const periodText = formatCertificationPeriod(entry, ui);

  return (
    <article
      className={cn(
        'group flex flex-col justify-between rounded-xl border p-5 sm:p-6 backdrop-blur-xs transition-colors duration-200',
        entry.isFreeCourseCompletion
          ? 'border-dashed border-border-strong bg-surface/55 hover:border-primary/40 hover:bg-surface/80'
          : 'border-border bg-surface/85 hover:border-border-strong'
      )}
    >
      <div>
        {/* Quiet top metadata line: Issuer + Credential Type / Course completion */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-muted-foreground">
            <span className="font-mono font-medium text-primary">
              {entry.issuerShort}
            </span>
            <span aria-hidden="true" className="text-border-strong">
              &middot;
            </span>
            <span>
              {entry.isFreeCourseCompletion
                ? ui.freeCourseLabel
                : entry.credentialType}
            </span>
          </div>
        </div>

        {/* Course Title */}
        <h3 className="mt-3 font-display text-base font-semibold leading-snug tracking-tight text-foreground sm:text-[1.0625rem]">
          {entry.title}
        </h3>

        {entry.subtitle ? (
          <p className="mt-1 text-xs italic text-muted-foreground">
            {entry.subtitle}
          </p>
        ) : null}

        {/* Full Issuer Name */}
        <p className="mt-2 text-xs text-muted-foreground">{entry.issuer}</p>

        {/* Course Period & Duration (only shown when available; no issue date or score) */}
        {periodText || entry.duration ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-muted-foreground tabular-nums">
            {periodText ? (
              <span className="inline-flex items-center gap-1.5">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80"
                  aria-hidden="true"
                />
                <span>{periodText}</span>
              </span>
            ) : null}
            {entry.duration ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground/80"
                  aria-hidden="true"
                />
                <span>{entry.duration}</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Credential ID + Actions Footer */}
      <div className="mt-5 space-y-3.5 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/70 px-3 py-1.5">
          <div className="min-w-0">
            <span className="block font-mono text-[10px] tracking-wider text-muted-foreground">
              {ui.credentialIdLabel}
            </span>
            <span className="block truncate font-mono text-xs font-medium text-foreground tabular-nums">
              {entry.credentialId}
            </span>
          </div>
          <CopyCredentialButton
            credentialId={entry.credentialId}
            copyLabel={ui.copyIdLabel}
            copiedLabel={ui.copiedLabel}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(entry)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:text-primary cursor-pointer whitespace-nowrap"
          >
            <Eye className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{ui.viewDetailsLabel}</span>
          </button>

          {entry.issuerWebsite ? (
            <a
              href={entry.issuerWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-primary whitespace-nowrap"
            >
              <span>{ui.verifyLabel}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/**
 * Interactive client explorer for Certifications:
 * category filters, separated formal vs. free course completion cards,
 * clipboard copy for credential IDs, and accessible Radix detail modal.
 */
export function CertificationsExplorer({
  entries,
  categories,
  ui,
}: CertificationsExplorerProps) {
  const [activeCategory, setActiveCategory] =
    React.useState<CertificationCategory>('all');
  const [selectedEntry, setSelectedEntry] =
    React.useState<HydratedCertificationEntry | null>(null);

  const categoryCounts = React.useMemo(() => {
    const counts: Record<CertificationCategory, number> = {
      all: entries.length,
      networking: 0,
      security: 0,
      'systems-virtualization': 0,
      linux: 0,
      'help-desk-hardware': 0,
    };

    for (const item of entries) {
      counts[item.category] += 1;
    }
    return counts;
  }, [entries]);

  const filteredEntries = React.useMemo(() => {
    if (activeCategory === 'all') return entries;
    return entries.filter((entry) => entry.category === activeCategory);
  }, [entries, activeCategory]);

  const formalEntries = React.useMemo(
    () => filteredEntries.filter((entry) => !entry.isFreeCourseCompletion),
    [filteredEntries]
  );

  const freeCourseEntries = React.useMemo(
    () => filteredEntries.filter((entry) => entry.isFreeCourseCompletion),
    [filteredEntries]
  );

  const selectedPeriod = selectedEntry
    ? formatCertificationPeriod(selectedEntry, ui)
    : null;

  return (
    <div>
      {/* Category Filter Bar */}
      <div
        role="group"
        aria-label="Filter certifications by category"
        className="mb-8 flex flex-wrap items-center gap-2"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = categoryCounts[category.id];

          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                  : 'border-border bg-surface/75 text-muted-foreground hover:border-border-strong hover:text-foreground'
              )}
            >
              <span>{category.label}</span>
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  isActive
                    ? 'text-primary-foreground/85'
                    : 'text-muted-foreground/75'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty Filter State */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface/70 px-6 py-12 text-center text-sm text-muted-foreground">
          {ui.emptyStateLabel}
        </div>
      ) : (
        <div className="space-y-10">
          {/* Primary Training & Certificate of Excellence Grid */}
          {formalEntries.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {formalEntries.map((entry) => (
                <CertificationCard
                  key={entry.slug}
                  entry={entry}
                  ui={ui}
                  onSelect={setSelectedEntry}
                />
              ))}
            </div>
          ) : null}

          {/* Visually Separated Free Course Completions (RetterCorp) */}
          {freeCourseEntries.length > 0 ? (
            <div className={formalEntries.length > 0 ? 'pt-2' : undefined}>
              <div className="mb-5 flex items-center gap-3">
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  {ui.freeCourseLabel}
                </span>
                <span
                  className="h-px flex-1 bg-border"
                  aria-hidden="true"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {freeCourseEntries.map((entry) => (
                  <CertificationCard
                    key={entry.slug}
                    entry={entry}
                    ui={ui}
                    onSelect={setSelectedEntry}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Certificate Detail Modal */}
      <Dialog
        open={selectedEntry !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          {selectedEntry ? (
            <>
              <DialogHeader className="pr-8">
                <div className="flex items-center gap-2 font-mono text-xs text-primary">
                  <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {selectedEntry.isFreeCourseCompletion
                      ? ui.freeCourseLabel
                      : selectedEntry.credentialType}
                  </span>
                </div>
                <DialogTitle className="pt-1 text-xl">
                  {selectedEntry.title}
                </DialogTitle>
                {selectedEntry.subtitle ? (
                  <DialogDescription className="italic">
                    {selectedEntry.subtitle}
                  </DialogDescription>
                ) : (
                  <DialogDescription>{selectedEntry.issuer}</DialogDescription>
                )}
              </DialogHeader>

              {/* Structured Metadata */}
              <dl className="mt-2 divide-y divide-border rounded-lg border border-border bg-background/60 px-4">
                <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                  <dt className="font-mono text-xs text-muted-foreground">
                    {ui.issuerLabel}
                  </dt>
                  <dd className="text-sm font-medium text-foreground sm:text-right">
                    {selectedEntry.issuer}
                  </dd>
                </div>

                <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                  <dt className="font-mono text-xs text-muted-foreground">
                    {ui.typeLabel}
                  </dt>
                  <dd className="text-sm font-medium text-foreground sm:text-right">
                    {selectedEntry.credentialType}
                  </dd>
                </div>

                <div className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                  <dt className="font-mono text-xs text-muted-foreground">
                    {ui.credentialIdLabel}
                  </dt>
                  <dd className="flex items-center gap-2">
                    <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                      {selectedEntry.credentialId}
                    </span>
                    <CopyCredentialButton
                      credentialId={selectedEntry.credentialId}
                      copyLabel={ui.copyIdLabel}
                      copiedLabel={ui.copiedLabel}
                    />
                  </dd>
                </div>

                {selectedPeriod ? (
                  <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                    <dt className="font-mono text-xs text-muted-foreground">
                      {ui.periodLabel}
                    </dt>
                    <dd className="font-mono text-xs text-foreground tabular-nums sm:text-right">
                      {selectedPeriod}
                    </dd>
                  </div>
                ) : null}

                {selectedEntry.duration ? (
                  <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                    <dt className="font-mono text-xs text-muted-foreground">
                      {ui.durationLabel}
                    </dt>
                    <dd className="font-mono text-xs text-foreground tabular-nums sm:text-right">
                      {selectedEntry.duration}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {selectedEntry.completionNote ? (
                <p className="rounded-lg border border-dashed border-border-strong bg-surface-elevated/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  {selectedEntry.completionNote}
                </p>
              ) : null}

              {/* Optional Certificate Image Slot — renders only when /public/certs/<slug>.png exists */}
              {selectedEntry.previewImagePath ? (
                <CertificationPreviewImage
                  key={selectedEntry.slug}
                  src={selectedEntry.previewImagePath}
                  alt={`${ui.certificatePreviewAltPrefix} ${selectedEntry.title} (${selectedEntry.issuerShort})`}
                />
              ) : null}

              {/* Modal Footer Actions */}
              {selectedEntry.issuerWebsite ? (
                <div className="flex justify-end pt-2">
                  <Button asChild size="sm">
                    <a
                      href={selectedEntry.issuerWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{ui.verifyLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
