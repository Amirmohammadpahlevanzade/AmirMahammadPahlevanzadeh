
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
import { motion, useReducedMotion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLanguage, type Language } from '@/components/providers/LanguageProvider';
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

const DATE_FORMATTER_EN = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const DATE_FORMATTER_FA = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Formats an ISO YYYY-MM-DD string deterministically without timezone drift:
 * Gregorian for English, Jalali (Persian) for Persian.
 */
function formatIsoDate(isoDate: string, language: Language): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const date = new Date(Date.UTC(year, month - 1, day));
  return language === 'fa'
    ? DATE_FORMATTER_FA.format(date)
    : DATE_FORMATTER_EN.format(date);
}

function formatCertificationPeriod(
  entry: CertificationEntry,
  ui: CertificationsContent['ui'],
  language: Language
): string | null {
  if (entry.periodStart && entry.periodEnd) {
    return `${formatIsoDate(entry.periodStart, language)} – ${formatIsoDate(entry.periodEnd, language)}`;
  }
  if (entry.singleDate) {
    const formatted = formatIsoDate(entry.singleDate, language);
    return entry.isSingleDay
      ? `${formatted} (${ui.singleDayLabel})`
      : formatted;
  }
  return null;
}

function CopyCredentialButton({
  credentialId,
  copyLabel,
  copyShortLabel,
  copiedLabel,
}: {
  credentialId: string;
  copyLabel: string;
  copyShortLabel: string;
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
          <span className="sr-only sm:not-sr-only">{copyShortLabel}</span>
        </>
      )}
    </button>
  );
}

function CertificationCard({
  entry,
  ui,
  language,
  onSelect,
}: {
  entry: HydratedCertificationEntry;
  ui: CertificationsContent['ui'];
  language: Language;
  onSelect: (entry: HydratedCertificationEntry) => void;
}) {
  const periodText = formatCertificationPeriod(entry, ui, language);

  return (
    <TiltCard3D
      as="article"
      maxTiltDeg={5}
      glowAccent={entry.isFreeCourseCompletion ? 'secondary' : 'primary'}
      className={cn(
        'group glass-panel holo-border flex h-full flex-col justify-between rounded-2xl border p-5 transition-colors duration-200 sm:p-6',
        entry.isFreeCourseCompletion
          ? 'border-dashed border-border-strong bg-surface/55 hover:border-secondary/50 hover:bg-surface/80'
          : 'border-border hover:border-primary/45'
      )}
    >
      <div className="flex h-full flex-col justify-between">
        <div>
          {/* Top holographic metadata badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium',
                entry.isFreeCourseCompletion
                  ? 'border-border-strong bg-surface-elevated/60 text-muted-foreground'
                  : 'border-primary/25 bg-primary-soft text-primary'
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  entry.isFreeCourseCompletion
                    ? 'bg-secondary'
                    : 'bg-primary'
                )}
                aria-hidden="true"
              />
              <span>{entry.issuerShort}</span>
            </span>

            <span className="font-mono text-[11px] text-muted-foreground">
              {entry.isFreeCourseCompletion
                ? ui.freeCourseLabel
                : entry.credentialType}
            </span>
          </div>

          {/* Course Title */}
          <h3 className="mt-4 font-display text-base font-bold leading-snug tracking-tight text-foreground sm:text-[1.0625rem]">
            {entry.title}
          </h3>

          {entry.subtitle ? (
            <p className="mt-1 text-xs italic text-muted-foreground">
              {entry.subtitle}
            </p>
          ) : null}

          {/* Full Issuer Name */}
          <p className="mt-2 text-xs text-muted-foreground">{entry.issuer}</p>

          {/* Course Period & Duration (only shown when available) */}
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
        <div className="mt-5 space-y-3.5 border-t border-border/80 pt-4">
          {entry.credentialId ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/70 px-3 py-2">
              <div className="min-w-0">
                <span className="block font-mono text-[10px] tracking-wider text-muted-foreground">
                  {ui.credentialIdLabel}
                </span>
                <span
                  dir="ltr"
                  className="block truncate font-mono text-xs font-medium text-foreground tabular-nums"
                >
                  {entry.credentialId}
                </span>
              </div>
              <CopyCredentialButton
                credentialId={entry.credentialId}
                copyLabel={ui.copyIdLabel}
                copyShortLabel={ui.copyShortLabel}
                copiedLabel={ui.copiedLabel}
              />
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelect(entry)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-background/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:border-primary/50 hover:text-primary cursor-pointer whitespace-nowrap"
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
      </div>
    </TiltCard3D>
  );
}

/**
 * Interactive client explorer for Certifications:
 * animated capsule category filters, holographic 3D tilt vault cards,
 * clipboard copy for credential IDs, and accessible Radix detail modal.
 */
export function CertificationsExplorer({
  entries,
  categories,
  ui,
}: CertificationsExplorerProps) {
  const { language } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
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
    ? formatCertificationPeriod(selectedEntry, ui, language)
    : null;

  return (
    <div>
      {/* Animated Capsule Category Filter Bar */}
      <div
        role="group"
        aria-label={ui.filterGroupAriaLabel}
        className="glass-panel mb-8 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-border p-1.5"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.id;
          const count = categoryCounts[category.id];
          const formattedCount =
            language === 'fa' ? count.toLocaleString('fa-IR') : count;

          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                'relative inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
                isActive
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={
                    prefersReducedMotion ? undefined : 'cert-filter-pill'
                  }
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-primary shadow-[0_6px_20px_-8px_var(--primary)]"
                  aria-hidden="true"
                />
              )}
              <span>{category.label}</span>
              <span
                className={cn(
                  'font-mono text-[11px] tabular-nums',
                  isActive
                    ? 'text-primary-foreground/85'
                    : 'text-muted-foreground/75'
                )}
              >
                {formattedCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty Filter State */}
      {filteredEntries.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-border px-6 py-12 text-center text-sm text-muted-foreground">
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
                  language={language}
                  onSelect={setSelectedEntry}
                />
              ))}
            </div>
          ) : null}

          {/* Visually Separated Free Course Completions */}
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
                    language={language}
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
        <DialogContent className="glass-panel max-h-[90vh] max-w-xl overflow-y-auto border-border-strong">
          {selectedEntry ? (
            <>
              <DialogHeader className="rounded-xl border border-border/80 bg-background/50 p-4 pe-10">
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
                  <dd className="text-sm font-medium text-foreground sm:text-end">
                    {selectedEntry.issuer}
                  </dd>
                </div>

                <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                  <dt className="font-mono text-xs text-muted-foreground">
                    {ui.typeLabel}
                  </dt>
                  <dd className="text-sm font-medium text-foreground sm:text-end">
                    {selectedEntry.credentialType}
                  </dd>
                </div>

                {selectedEntry.credentialId ? (
                  <div className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center">
                    <dt className="font-mono text-xs text-muted-foreground">
                      {ui.credentialIdLabel}
                    </dt>
                    <dd className="flex items-center gap-2">
                      <span dir="ltr" className="font-mono text-xs font-medium text-foreground tabular-nums">
                        {selectedEntry.credentialId}
                      </span>
                      <CopyCredentialButton
                        credentialId={selectedEntry.credentialId}
                        copyLabel={ui.copyIdLabel}
                        copyShortLabel={ui.copyShortLabel}
                        copiedLabel={ui.copiedLabel}
                      />
                    </dd>
                  </div>
                ) : null}

                {selectedPeriod ? (
                  <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                    <dt className="font-mono text-xs text-muted-foreground">
                      {ui.periodLabel}
                    </dt>
                    <dd className="font-mono text-xs text-foreground tabular-nums sm:text-end">
                      {selectedPeriod}
                    </dd>
                  </div>
                ) : null}

                {selectedEntry.duration ? (
                  <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                    <dt className="font-mono text-xs text-muted-foreground">
                      {ui.durationLabel}
                    </dt>
                    <dd className="font-mono text-xs text-foreground tabular-nums sm:text-end">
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
