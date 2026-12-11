import type { Language } from '@/components/providers/LanguageProvider';

export interface AtAGlanceItem {
  label: string;
  value: string;
}

export interface AboutContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  /** Concise positioning line used in the Hero section */
  headlineSummary: string;
  /** Source bio paragraphs */
  paragraphs: string[];
  atAGlanceTitle: string;
  atAGlance: AtAGlanceItem[];
  focusAreasLabel: string;
  /** Derived strictly from the provided skills list */
  focusAreas: string[];
}

export const aboutContent: AboutContent = {
  sectionIndex: '01',
  sectionLabel: 'About',
  sectionTitle: 'Bridging Physical Infrastructure and Practical Support',
  headlineSummary:
    'Result-oriented IT Specialist bridging network infrastructure, physical connectivity, and reliable user support.',
  paragraphs: [
    'I am an IT Specialist focused on network infrastructure and technical support. My approach is to bridge the gap between underlying IT infrastructure and end-user experience by designing, implementing, and maintaining reliable, well-structured networks that ensure stable performance, seamless connectivity, and dependable operation.',
  ],
  atAGlanceTitle: 'At a Glance',
  atAGlance: [
    {
      label: 'Current Role',
      value: 'Network and Infrastructure Specialist at ACO Battery',
    },
    {
      label: 'Location',
      value: 'Iran - Ardabil',
    },
    {
      label: 'Education in Progress',
      value: "Master's Degree, Information Technology — Islamic Azad University",
    },
  ],
  focusAreasLabel: 'Focus Areas',
  focusAreas: [
    'Network Infrastructure',
    'Virtualization',
    'Windows Server',
    'Veeam Backup & Replication',
    'Network Troubleshooting',
    'Technical Support',
  ],
};

export const aboutContentFa: AboutContent = {
  sectionIndex: '۰۱',
  sectionLabel: 'درباره من',
  sectionTitle: 'پیوند زیرساخت فیزیکی و پشتیبانی کاربردی',
  headlineSummary:
    'کارشناس نتیجه‌محور فناوری اطلاعات؛ پلی میان زیرساخت پایدار شبکه و پشتیبانی مطمئن کاربران.',
  paragraphs: [
    'کارشناس فناوری اطلاعات با تمرکز بر زیرساخت شبکه و پشتیبانی فنی هستم. رویکرد من ایجاد پیوندی مؤثر میان زیرساخت‌های فنی و تجربه کاربران نهایی است؛ با هدف طراحی، پیاده‌سازی و نگهداری شبکه‌هایی استاندارد، پایدار و قابل‌اعتماد که عملکردی روان و بدون اختلال را تضمین کنند.',
  ],
  atAGlanceTitle: 'در یک نگاه',
  atAGlance: [
    {
      label: 'موقعیت فعلی',
      value: 'کارشناس شبکه و زیرساخت در شرکت آکو باتری (ACO Battery)',
    },
    {
      label: 'محل سکونت',
      value: 'ایران — اردبیل',
    },
    {
      label: 'تحصیلات در حال انجام',
      value: 'کارشناسی ارشد فناوری اطلاعات — دانشگاه آزاد اسلامی',
    },
  ],
  focusAreasLabel: 'حوزه‌های تمرکز',
  focusAreas: [
    'زیرساخت شبکه',
    'مجازی‌سازی',
    'Windows Server',
    'Veeam Backup & Replication',
    'عیب‌یابی شبکه',
    'پشتیبانی فنی',
  ],
};

export function getAboutContent(language: Language): AboutContent {
  return language === 'fa' ? aboutContentFa : aboutContent;
}
