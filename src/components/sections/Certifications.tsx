import { SectionHeading } from '@/components/layout/SectionHeading';
import { FadeIn } from '@/components/ui/FadeIn';
import { TiltCard3D } from '@/components/ui/TiltCard3D';
import {
  CertificationsExplorer,
  type HydratedCertificationEntry,
} from '@/components/sections/CertificationsExplorer';
import { useLanguage } from '@/components/providers/LanguageProvider';
import {
  certificationSummary,
  getCertificationsContent,
} from '@/content/certifications';
import { publicAssetExists } from '@/lib/assets';

/**
 * Certifications centerpiece section: Holographic 3D Credential Vault.
 * Detects optional certificate preview images at `/public/certs/<slug>.png`
 * via Vite's public-asset index and renders a TiltCard3D summary dock inside SectionHeading.
 */
export function Certifications() {
  const { language } = useLanguage();
  const certificationsContent = getCertificationsContent(language);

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

  const summaryDock = (
    <TiltCard3D
      maxTiltDeg={5}
      className="glass-panel holo-border rounded-2xl border border-border px-5 py-4"
    >
      <dl
        aria-label={certificationsContent.summaryLabels.summaryAriaLabel}
        className="flex items-center"
      >
        <div className="pe-6">
          <dt className="font-mono text-[11px] text-muted-foreground">
            {certificationsContent.summaryLabels.totalCertificates}
          </dt>
          <dd className="mt-1 font-display text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {language === 'fa'
              ? certificationSummary.totalCertifications.toLocaleString('fa-IR')
              : certificationSummary.totalCertifications}
          </dd>
        </div>
        <div className="border-s border-border ps-6">
          <dt className="font-mono text-[11px] text-muted-foreground">
            {certificationsContent.summaryLabels.totalIssuers}
          </dt>
          <dd className="mt-1 font-display text-3xl font-bold tracking-tight text-primary tabular-nums">
            {language === 'fa'
              ? certificationSummary.totalIssuers.toLocaleString('fa-IR')
              : certificationSummary.totalIssuers}
          </dd>
        </div>
      </dl>
    </TiltCard3D>
  );

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="border-b border-border py-16 sm:py-24"
    >
      <FadeIn>
        <SectionHeading
          index={certificationsContent.sectionIndex}
          label={certificationsContent.sectionLabel}
          title={certificationsContent.sectionTitle}
          description={certificationsContent.sectionDescription}
          headingId="certifications-heading"
          aside={summaryDock}
        />

        <CertificationsExplorer
          entries={hydratedEntries}
          categories={certificationsContent.categories}
          ui={certificationsContent.ui}
        />
      </FadeIn>
    </section>
  );
}
