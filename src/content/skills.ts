import type { Language } from '@/components/providers/LanguageProvider';

export type SkillGroupIconName = 'server' | 'network' | 'wrench';

export interface SkillGroup {
  id: string;
  title: string;
  icon: SkillGroupIconName;
  skills: string[];
}

export interface SkillsContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  groups: SkillGroup[];
}

export const skillsContent: SkillsContent = {
  sectionIndex: '03',
  sectionLabel: 'Skills',
  sectionTitle: 'Core Capabilities',
  sectionDescription:
    'Technical domains spanning systems administration, network operations, hardware maintenance, and user support.',
  groups: [
    {
      id: 'infrastructure-systems',
      title: 'Infrastructure & Systems',
      icon: 'server',
      skills: [
        'Windows Server',
        'Virtualization',
        'Veeam Backup & Replication',
        'Network Infrastructure',
        'Network Cabling & Server Room',
        'Server & PC Hardware Maintenance',
        'Linux Fundamentals',
      ],
    },
    {
      id: 'networking-support',
      title: 'Networking & Support',
      icon: 'network',
      skills: [
        'Network Troubleshooting',
        'Routing & Switching',
        'MikroTik RouterOS',
        'Network Security Fundamentals',
        'Windows 10 & Endpoint Support',
        'Technical Support',
        'Help Desk Support',
      ],
    },
    {
      id: 'professional',
      title: 'Professional',
      icon: 'wrench',
      skills: [
        'Problem Solving',
        'Incident & Downtime Resolution',
        'System Monitoring & Maintenance',
        'Technical & Hardware Documentation',
        'IT Team Coordination',
        'End-User Support & Communication',
      ],
    },
  ],
};

export const skillsContentFa: SkillsContent = {
  sectionIndex: '۰۳',
  sectionLabel: 'مهارت‌ها',
  sectionTitle: 'توانمندی‌های کلیدی',
  sectionDescription:
    'حوزه‌های تخصصی در مدیریت سیستم‌ها، عملیات شبکه، نگهداری سخت‌افزار و پشتیبانی فنی کاربران.',
  groups: [
    {
      id: 'infrastructure-systems',
      title: 'زیرساخت و سیستم‌ها',
      icon: 'server',
      skills: [
        'Windows Server',
        'مجازی‌سازی (Virtualization)',
        'Veeam Backup & Replication',
        'زیرساخت شبکه',
        'کابل‌کشی شبکه و تجهیزات اتاق سرور',
        'نصب و نگهداری سخت‌افزار سرور و کامپیوتر',
        'مبانی سیستم‌عامل لینوکس (Linux)',
      ],
    },
    {
      id: 'networking-support',
      title: 'شبکه و پشتیبانی',
      icon: 'network',
      skills: [
        'عیب‌یابی شبکه',
        'مسیریابی و سوئیچینگ',
        'پیکربندی تجهیزات MikroTik',
        'مبانی امنیت شبکه',
        'نصب و پشتیبانی ویندوز ۱۰ و ایستگاه‌های کاری',
        'پشتیبانی فنی',
        'پشتیبانی Help Desk',
      ],
    },
    {
      id: 'professional',
      title: 'مهارت‌های حرفه‌ای',
      icon: 'wrench',
      skills: [
        'حل مسئله',
        'تشخیص و رفع سریع اختلالات',
        'پایش تجهیزات و نگهداری دوره‌ای سیستم‌ها',
        'مستندسازی فنی و پیکربندی‌ها',
        'هماهنگی و همکاری در تیم IT',
        'پشتیبانی کاربرمحور و ارتباط مؤثر',
      ],
    },
  ],
};

export function getSkillsContent(language: Language): SkillsContent {
  return language === 'fa' ? skillsContentFa : skillsContent;
}
