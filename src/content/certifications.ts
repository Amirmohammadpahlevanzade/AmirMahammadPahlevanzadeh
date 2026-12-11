import type { Language } from '@/components/providers/LanguageProvider';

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
  /** Verification URL provided only for issuers with a stated website (MFTPlus, Cando, RetterCorp, Cisco Networking Academy) */
  issuerWebsite?: string;
  credentialType: string;
  credentialId?: string;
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
    summaryAriaLabel: string;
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
    copyShortLabel: string;
    copiedLabel: string;
    viewDetailsLabel: string;
    singleDayLabel: string;
    achievedLabel: string;
    emptyStateLabel: string;
    certificatePreviewAltPrefix: string;
    filterGroupAriaLabel: string;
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
  {
    slug: 'netacad-networking-basics',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    issuerShort: 'Cisco NetAcad',
    issuerWebsite: 'https://www.netacad.com',
    credentialType: 'Certificate of Course Completion',
    singleDate: '2026-12-09',
    category: 'networking',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'netacad-operating-systems-basics',
    title: 'Operating Systems Basics',
    issuer: 'Cisco Networking Academy',
    issuerShort: 'Cisco NetAcad',
    issuerWebsite: 'https://www.netacad.com',
    credentialType: 'Certificate of Course Completion',
    credentialId: '3d5c218a-875c-463e-9205-5dca878b7a55',
    singleDate: '2026-12-09',
    category: 'systems-virtualization',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'netacad-computer-hardware-basics',
    title: 'Computer Hardware Basics',
    issuer: 'Cisco Networking Academy',
    issuerShort: 'Cisco NetAcad',
    issuerWebsite: 'https://www.netacad.com',
    credentialType: 'Certificate of Course Completion',
    singleDate: '2026-12-09',
    category: 'help-desk-hardware',
    isFreeCourseCompletion: false,
  },
  {
    slug: 'netacad-it-customer-support-basics',
    title: 'IT Customer Support Basics',
    issuer: 'Cisco Networking Academy',
    issuerShort: 'Cisco NetAcad',
    issuerWebsite: 'https://www.netacad.com',
    credentialType: 'Certificate of Course Completion',
    credentialId: '51768410-9505-4ae8-b76c-3168144579d6',
    singleDate: '2026-12-09',
    category: 'help-desk-hardware',
    isFreeCourseCompletion: false,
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
    summaryAriaLabel: 'Certification summary',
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
    copyShortLabel: 'Copy',
    copiedLabel: 'Copied',
    viewDetailsLabel: 'Details',
    singleDayLabel: 'Single-day course',
    achievedLabel: 'Completed',
    emptyStateLabel: 'No certifications match the selected category.',
    certificatePreviewAltPrefix: 'Certificate preview for',
    filterGroupAriaLabel: 'Filter certifications by category',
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

const FA_ISSUER_MAP: Record<string, { issuer: string; issuerShort: string }> = {
  'Tehran Institute of Technology (MFTPlus)': {
    issuer: 'مجتمع فنی تهران (MFTPlus)',
    issuerShort: 'مجتمع فنی تهران',
  },
  'Cando Engineering Academy': {
    issuer: 'آکادمی مهندسی کندو (Cando)',
    issuerShort: 'آکادمی کندو',
  },
  'Lian Group / Lian Academy': {
    issuer: 'گروه و آکادمی لیان (Lian Academy)',
    issuerShort: 'آکادمی لیان',
  },
  'RetterCorp Academy': {
    issuer: 'آکادمی RetterCorp',
    issuerShort: 'RetterCorp',
  },
  'Cisco Networking Academy': {
    issuer: 'آکادمی شبکه سیسکو (Cisco Networking Academy)',
    issuerShort: 'Cisco NetAcad',
  },
};

const FA_CREDENTIAL_TYPE_MAP: Record<string, string> = {
  'Certificate of Completion': 'گواهی پایان دوره',
  'Certificate of Course Completion': 'گواهی پایان دوره',
  'Certificate of Excellence': 'گواهینامه عالی',
  'Certificate of Appreciation': 'گواهی تقدیر و پایان دوره',
};

const FA_DURATION_MAP: Record<string, string> = {
  '30 h': '۳۰ ساعت',
  '42 h': '۴۲ ساعت',
  '75 h': '۷۵ ساعت',
  '24 h': '۲۴ ساعت',
  '1 h 14 min': '۱ ساعت و ۱۴ دقیقه',
  '1 h 16 min': '۱ ساعت و ۱۶ دقیقه',
};

const FA_CERT_OVERRIDES: Record<
  string,
  Partial<Pick<CertificationEntry, 'title' | 'completionNote'>>
> = {
  'mftplus-windows-10': {
    title: 'نصب و پیکربندی Windows 10',
  },
  'cando-vcf-9': {
    title: 'آشنایی فنی با VMware Cloud Foundation 9 (VCF 9)',
  },
  'cando-mtcna': {
    title: 'MTCNA – مدرک شبکه MikroTik',
  },
  'rettercorp-help-desk': {
    title: 'پشتیبانی فنی حرفه‌ای و Help Desk',
    completionNote:
      'گواهی پایان دوره رایگان آکادمی RetterCorp (مدرک آزمون رسمی محسوب نمی‌شود).',
  },
  'rettercorp-pc-hardware': {
    title: 'سخت‌افزار کامپیوتر: قطعات، سازگاری و اسمبل',
    completionNote:
      'گواهی پایان دوره رایگان آکادمی RetterCorp (مدرک آزمون رسمی محسوب نمی‌شود).',
  },
  'netacad-networking-basics': {
    title: 'مبانی شبکه (Networking Basics)',
  },
  'netacad-operating-systems-basics': {
    title: 'مبانی سیستم‌عامل‌ها (Operating Systems Basics)',
  },
  'netacad-computer-hardware-basics': {
    title: 'مبانی سخت‌افزار کامپیوتر (Computer Hardware Basics)',
  },
  'netacad-it-customer-support-basics': {
    title: 'مبانی پشتیبانی فنی و مشتریان IT (IT Customer Support Basics)',
  },
};

const sortedCertificationsFa: CertificationEntry[] = sortedCertifications.map(
  (entry) => {
    const mappedIssuer = FA_ISSUER_MAP[entry.issuer];
    const override = FA_CERT_OVERRIDES[entry.slug];

    return {
      ...entry,
      title: override?.title ?? entry.title,
      issuer: mappedIssuer?.issuer ?? entry.issuer,
      issuerShort: mappedIssuer?.issuerShort ?? entry.issuerShort,
      credentialType:
        FA_CREDENTIAL_TYPE_MAP[entry.credentialType] ?? entry.credentialType,
      duration: entry.duration
        ? (FA_DURATION_MAP[entry.duration] ?? entry.duration)
        : undefined,
      completionNote: override?.completionNote ?? entry.completionNote,
    };
  }
);

export const certificationsContentFa: CertificationsContent = {
  sectionIndex: '۰۴',
  sectionLabel: 'مدارک و دوره‌ها',
  sectionTitle: 'آموزش‌ها و گواهینامه‌ها',
  sectionDescription:
    'دوره‌های گذرانده‌شده و گواهینامه‌های معتبر در حوزه‌های شبکه، امنیت، مجازی‌سازی، لینوکس و پشتیبانی فنی.',
  summaryLabels: {
    summaryAriaLabel: 'خلاصه گواهینامه‌ها',
    totalCertificates: 'گواهینامه',
    totalIssuers: 'مؤسسه آموزشی',
  },
  ui: {
    credentialIdLabel: 'شناسه گواهینامه',
    periodLabel: 'بازه دوره',
    durationLabel: 'مدت دوره',
    issuerLabel: 'مؤسسه صادرکننده',
    typeLabel: 'نوع مدرک',
    freeCourseLabel: 'دوره‌های تکمیل‌شده رایگان',
    verifyLabel: 'سایت مؤسسه',
    copyIdLabel: 'کپی شناسه گواهینامه',
    copyShortLabel: 'کپی',
    copiedLabel: 'کپی شد',
    viewDetailsLabel: 'جزئیات',
    singleDayLabel: 'دوره یک‌روزه',
    achievedLabel: 'تاریخ اخذ',
    emptyStateLabel: 'گواهینامه‌ای در این دسته‌بندی یافت نشد.',
    certificatePreviewAltPrefix: 'تصویر گواهینامه',
    filterGroupAriaLabel: 'فیلتر گواهینامه‌ها بر اساس دسته‌بندی',
  },
  categories: [
    { id: 'all', label: 'همه' },
    { id: 'networking', label: 'شبکه' },
    { id: 'security', label: 'امنیت' },
    { id: 'systems-virtualization', label: 'سیستم‌ها و مجازی‌سازی' },
    { id: 'linux', label: 'لینوکس' },
    { id: 'help-desk-hardware', label: 'پشتیبانی و سخت‌افزار' },
  ],
  entries: sortedCertificationsFa,
};

export function getCertificationsContent(
  language: Language
): CertificationsContent {
  return language === 'fa' ? certificationsContentFa : certificationsContent;
}
