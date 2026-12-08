export type CertificationCategory =
  | 'all'
  | 'networking'
  | 'security'
  | 'systems-virtualization'
  | 'linux'
  | 'help-desk-hardware';

export interface CertificationFilterOption {
  id: CertificationCategory;
  label: string;
}

export interface CertificationEntry {
  /** Unique slug; also maps to optional /public/certs/<slug>.png preview image */
  slug: string;
  title: string;
  /** Optional original-language subtitle when applicable */
  subtitle?: string;
  issuer: string;
  issuerShort: string;
  /** Verification URL provided only for issuers with a stated website (MFTPlus, Cando, RetterCorp) */
  issuerWebsite?: string;
  credentialType: string;
  credentialId: string;
  /** ISO start date (YYYY-MM-DD) when a course period is available */
  periodStart?: string;
  /** ISO end date (YYYY-MM-DD) when a course period is available */
  periodEnd?: string;
  /** ISO single achievement or single-day course date (YYYY-MM-DD) */
  singleDate?: string;
  /** True when course occurred on a single day (e.g. technical overview) */
  isSingleDay?: boolean;
  /** Course duration when available (e.g. "75 h", "1 h 14 min") */
  duration?: string;
  category: Exclude<CertificationCategory, 'all'>;
  /** Visually distinguishes free course completion certificates from official training/exams */
  isFreeCourseCompletion: boolean;
  /** Short clarifying note shown in detail view for free completion courses */
  completionNote?: string;
}

export interface CertificationsContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  summaryLabels: {
    totalCertificates: string;
    totalIssuers: string;
  };
  ui: {
    credentialIdLabel: string;
    periodLabel: string;
    durationLabel: string;
    issuerLabel: string;
    typeLabel: string;
    freeCourseLabel: string;
    verifyLabel: string;
    copyIdLabel: string;
    copiedLabel: string;
    viewDetailsLabel: string;
    singleDayLabel: string;
    achievedLabel: string;
    emptyStateLabel: string;
    certificatePreviewAltPrefix: string;
  };
  categories: CertificationFilterOption[];
  entries: CertificationEntry[];
}

const RAW_CERTIFICATIONS: CertificationEntry[] = [
  {
    slug: 'mftplus-network-plus',
    title: 'Network+',
    issuer: 'Tehran Institute of Technology (MFTPlus)',
    issuerShort: 'MFTPlus',
    issuerWebsite: 'https://www.mftplus.com',
    credentialType: 'Certificate of Completion',
    credentialId: '1669760',
    periodStart: '2023-10-24',
    periodEnd: '2023-11-19',
    duration: '30 h',
    category: 'networking',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'mftplus-windows-10',
    title: 'Installing and Configuring Windows 10',
    issuer: 'Tehran Institute of Technology (MFTPlus)',
    issuerShort: 'MFTPlus',
    issuerWebsite: 'https://www.mftplus.com',
    credentialType: 'Certificate of Completion',
    credentialId: '1693991',
    periodStart: '2023-11-17',
    periodEnd: '2023-12-29',
    duration: '42 h',
    category: 'systems-virtualization',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'mftplus-ccna-200-301',
    title: 'CCNA 200-301',
    issuer: 'Tehran Institute of Technology (MFTPlus)',
    issuerShort: 'MFTPlus',
    issuerWebsite: 'https://www.mftplus.com',
    credentialType: 'Certificate of Completion',
    credentialId: '1909369',
    periodStart: '2025-08-29',
    periodEnd: '2025-12-12',
    duration: '75 h',
    category: 'networking',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'cando-security-plus',
    title: 'Security+',
    issuer: 'Cando Engineering Academy',
    issuerShort: 'Cando',
    issuerWebsite: 'https://cando.ac',
    credentialType: 'Certificate of Excellence',
    credentialId: '04/27871',
    periodStart: '2025-07-10',
    periodEnd: '2025-08-15',
    category: 'security',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'cando-vcf-9',
    title: 'VMware Cloud Foundation 9 (VCF 9) Technical Overview',
    issuer: 'Cando Engineering Academy',
    issuerShort: 'Cando',
    issuerWebsite: 'https://cando.ac',
    credentialType: 'Certificate of Excellence',
    credentialId: '05/44273',
    singleDate: '2026-10-16',
    isSingleDay: true,
    category: 'systems-virtualization',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'cando-network-plus',
    title: 'Network+',
    issuer: 'Cando Engineering Academy',
    issuerShort: 'Cando',
    issuerWebsite: 'https://cando.ac',
    credentialType: 'Certificate of Excellence',
    credentialId: '04/27872',
    periodStart: '2025-07-11',
    periodEnd: '2025-08-29',
    category: 'networking',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'cando-mtcna',
    title: 'MTCNA – MikroTik Certified Network Associate',
    issuer: 'Cando Engineering Academy',
    issuerShort: 'Cando',
    issuerWebsite: 'https://cando.ac',
    credentialType: 'Certificate of Excellence',
    credentialId: '03/10559',
    periodStart: '2024-04-18',
    periodEnd: '2024-05-29',
    category: 'networking',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'lian-linux-essentials',
    title: 'Linux Essentials',
    issuer: 'Lian Group / Lian Academy',
    issuerShort: 'Lian Academy',
    credentialType: 'Certificate of Appreciation',
    credentialId: 'LA-403-5125-BASE',
    // Achieved 1403/07/29 (Jalali) ≈ 2024-10-20 (Gregorian)
    singleDate: '2024-10-20',
    duration: '24 h',
    category: 'linux',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'rettercorp-help-desk',
    title: 'Help Desk and Professional Technical Support',
    subtitle: 'Mesa de ayuda y soporte técnico profesional',
    issuer: 'RetterCorp Academy',
    issuerShort: 'RetterCorp',
    issuerWebsite: 'https://www.rettercorp.com',
    credentialType: 'Certificate of Completion',
    credentialId: 'RC-TOTM-DYHQ-18WX',
    duration: '1 h 14 min',
    category: 'help-desk-hardware',
    isFreeCourseCompletion: true,
    completionNote:
      'Free RetterCorp course completion certificate (not an official exam credential).',
  },
  {
    slug: 'rettercorp-pc-hardware',
    title: 'PC Hardware: components, compatibility and building',
    issuer: 'RetterCorp Academy',
    issuerShort: 'RetterCorp',
    issuerWebsite: 'https://www.rettercorp.com',
    credentialType: 'Certificate of Completion',
    // Note: Certificate displays a slashed zero (S0L1) matching RetterCorp verification token
    credentialId: 'RC-THSN-S0L1-PCSW',
    duration: '1 h 16 min',
    category: 'help-desk-hardware',
    isFreeCourseCompletion: true,
    completionNote:
      'Free RetterCorp course completion certificate (not an official exam credential).',
  },
];

/**
 * Sorts certifications by course period (newest first).
 * Entries without a period are placed last in their original order.
 */
function getSortTimestamp(entry: CertificationEntry): number | null {
  const referenceDate = entry.periodEnd ?? entry.singleDate ?? entry.periodStart;
  if (!referenceDate) return null;
  const parsed = Date.parse(referenceDate);
  return Number.isNaN(parsed) ? null : parsed;
}

export const sortedCertifications: CertificationEntry[] = [
  ...RAW_CERTIFICATIONS,
].sort((a, b) => {
  const timeA = getSortTimestamp(a);
  const timeB = getSortTimestamp(b);

  if (timeA === null && timeB === null) return 0;
  if (timeA === null) return 1;
  if (timeB === null) return -1;
  return timeB - timeA;
});

/** Computable summary statistics derived strictly from the dataset */
export const certificationSummary = {
  totalCertifications: sortedCertifications.length,
  totalIssuers: new Set(sortedCertifications.map((item) => item.issuer)).size,
} as const;

export const certificationsContent: CertificationsContent = {
  sectionIndex: '04',
  sectionLabel: 'Certifications',
  sectionTitle: 'Training & Credentials',
  sectionDescription:
    'Verified course completions and certificates of excellence across networking, security, virtualization, Linux, and technical support.',
  summaryLabels: {
    totalCertificates: 'Certifications',
    totalIssuers: 'Issuers',
  },
  ui: {
    credentialIdLabel: 'Credential ID',
    periodLabel: 'Period',
    durationLabel: 'Duration',
    issuerLabel: 'Issuer',
    typeLabel: 'Type',
    freeCourseLabel: 'Course completion',
    verifyLabel: 'Verify issuer',
    copyIdLabel: 'Copy credential ID',
    copiedLabel: 'Copied',
    viewDetailsLabel: 'Details',
    singleDayLabel: 'Single-day course',
    achievedLabel: 'Completed',
    emptyStateLabel: 'No certifications match the selected category.',
    certificatePreviewAltPrefix: 'Certificate preview for',
  },
  categories: [
    { id: 'all', label: 'All' },
    { id: 'networking', label: 'Networking' },
    { id: 'security', label: 'Security' },
    { id: 'systems-virtualization', label: 'Systems & Virtualization' },
    { id: 'linux', label: 'Linux' },
    { id: 'help-desk-hardware', label: 'Help Desk & Hardware' },
  ],
  entries: sortedCertifications,
};
