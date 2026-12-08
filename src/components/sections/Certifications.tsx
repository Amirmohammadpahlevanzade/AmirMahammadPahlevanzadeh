import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import {
  CertificationsExplorer,
  type HydratedCertificationEntry,
} from '@/components/sections/CertificationsExplorer';
import {
  certificationsContent,
  certificationSummary,
} from '@/content/certifications';
import { publicAssetExists } from '@/lib/assets';

/**
 * Certifications centerpiece section.
 * Detects optional certificate preview images at `/public/certs/<slug>.png`
 * via Vite's public-asset index and renders the computable summary strip alongside the interactive explorer.
 */
export function Certifications() {
  const hydratedEntries: HydratedCertificationEntry[] =
    certificationsContent.entries.map((entry) => {
      const candidatePath = `/certs/${entry.slug}.png`;
      return {
        ...entry,
        previewImagePath: publicAssetExists(candidatePath)
          ? candidatePath
          : undefined,
      };
    });

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        {/* Header Row + Computable Summary Strip (Total Certifications & Issuers Only) */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            index={certificationsContent.sectionIndex}
            label={certificationsContent.sectionLabel}
            title={certificationsContent.sectionTitle}
            description={certificationsContent.sectionDescription}
            headingId="certifications-heading"
            className="mb-0"
          />

          <dl
            aria-label="Certification summary"
            className="flex shrink-0 items-center divide-x divide-border rounded-xl border border-border bg-surface/80 px-5 py-3.5 backdrop-blur-xs"
          >
            <div className="pr-5">
              <dt className="font-mono text-[11px] text-muted-foreground">
                {certificationsContent.summaryLabels.totalCertificates}
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {certificationSummary.totalCertifications}
              </dd>
            </div>
            <div className="pl-5">
              <dt className="font-mono text-[11px] text-muted-foreground">
                {certificationsContent.summaryLabels.totalIssuers}
              </dt>
              <dd className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {certificationSummary.totalIssuers}
              </dd>
            </div>
          </dl>
        </div>

        <CertificationsExplorer
          entries={hydratedEntries}
          categories={certificationsContent.categories}
          ui={certificationsContent.ui}
        />
      </FadeIn>
    </section>
  );
}
