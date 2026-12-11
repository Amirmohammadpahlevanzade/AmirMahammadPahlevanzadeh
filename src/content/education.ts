import type { Language } from '@/components/providers/LanguageProvider';

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field: string;
  period: string;
  inProgress: boolean;
}

export interface EducationContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  inProgressLabel: string;
  completedLabel: string;
  entries: EducationEntry[];
}

export const educationContent: EducationContent = {
  sectionIndex: '05',
  sectionLabel: 'Education',
  sectionTitle: 'Academic Background',
  sectionDescription:
    'Formal university studies in information technology and computer engineering.',
  inProgressLabel: 'In progress',
  completedLabel: 'Completed',
  entries: [
    {
      id: 'islamic-azad-university-msc-it',
      institution: 'Islamic Azad University',
      degree: "Master's Degree",
      field: 'Information Technology',
      period: 'Oct 2026 – Present',
      inProgress: true,
    },
    {
      id: 'payame-noor-university-bsc-ce',
      institution: 'Payame Noor University',
      degree: "Bachelor's Degree",
      field: 'Computer Engineering',
      period: 'Jan 2021 – Jan 2025',
      inProgress: false,
    },
  ],
};

export const educationContentFa: EducationContent = {
  sectionIndex: '۰۵',
  sectionLabel: 'تحصیلات',
  sectionTitle: 'سوابق تحصیلی',
  sectionDescription:
    'تحصیلات دانشگاهی در رشته‌های فناوری اطلاعات و مهندسی کامپیوتر.',
  inProgressLabel: 'در حال تحصیل',
  completedLabel: 'فارغ‌التحصیل',
  entries: [
    {
      id: 'islamic-azad-university-msc-it',
      institution: 'دانشگاه آزاد اسلامی',
      degree: 'کارشناسی ارشد',
      field: 'فناوری اطلاعات',
      period: 'مهر ۱۴۰۵ – تاکنون',
      inProgress: true,
    },
    {
      id: 'payame-noor-university-bsc-ce',
      institution: 'دانشگاه پیام نور',
      degree: 'کارشناسی',
      field: 'مهندسی کامپیوتر',
      period: 'دی ۱۳۹۹ – دی ۱۴۰۳',
      inProgress: false,
    },
  ],
};

export function getEducationContent(language: Language): EducationContent {
  return language === 'fa' ? educationContentFa : educationContent;
}
