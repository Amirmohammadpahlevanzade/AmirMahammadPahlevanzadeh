import type { Language } from '@/components/providers/LanguageProvider';

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  employmentType?: string;
  workMode?: string;
  location?: string;
  period: string;
  duration?: string;
  isCurrent: boolean;
  description?: string;
  highlights?: string[];
  skills: string[];
}

export interface ExperienceContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  currentBadgeLabel: string;
  skillsUsedLabelPrefix: string;
  entries: ExperienceEntry[];
}

export const experienceContent: ExperienceContent = {
  sectionIndex: '02',
  sectionLabel: 'Experience',
  sectionTitle: 'Work History',
  sectionDescription:
    'Hands-on infrastructure, network cabling, virtualization, and systems administration roles.',
  currentBadgeLabel: 'Current',
  skillsUsedLabelPrefix: 'Skills used at',
  entries: [
    {
      id: 'aco-battery-network-infrastructure-specialist',
      role: 'Network and Infrastructure Specialist',
      company: 'ACO Battery',
      period: 'Mar 2026 – Present',
      duration: '10 mos',
      isCurrent: true,
      description:
        'Managing and implementing network cabling and physical infrastructure.',
      highlights: [
        'Providing Help Desk support to resolve hardware and connectivity issues.',
        'Installing, configuring, and maintaining IT equipment and network devices.',
        'Ensuring stable network performance through regular maintenance and troubleshooting.',
      ],
      skills: [
        'Virtualization',
        'Veeam Backup & Replication',
        'Windows Server',
      ],
    },
    {
      id: 'sarvpos-server-hardware-it-support-technician',
      role: 'Server Hardware & IT Support Technician',
      company: 'sarvpos.com',
      employmentType: 'Part-time',
      workMode: 'On-site',
      location: 'Iran',
      period: 'Dec 2024 – Dec 2025',
      duration: '1 yr 1 mo',
      isCurrent: false,
      description:
        "Provided hardware and IT support for the company's on-premises server infrastructure and related equipment.",
      highlights: [
        'Diagnosed and resolved hardware issues affecting servers, workstations, and peripherals.',
        'Assisted with server installation, setup, maintenance, and component replacement.',
        'Monitored equipment status and supported troubleshooting to reduce service interruptions.',
        'Helped maintain server-room equipment, cabling, and hardware documentation.',
        'Coordinated with the IT team to support the availability and reliability of company systems.',
        'Followed backup and data-protection procedures and reported backup errors when identified.',
      ],
      skills: [],
    },
    {
      id: 'dics-group-system-administrator',
      role: 'System Administrator',
      company: 'Dics Group',
      employmentType: 'Full-time',
      workMode: 'On-site',
      location: 'Ardebil',
      period: 'Apr 2023 – Apr 2025',
      duration: '2 yrs 1 mo',
      isCurrent: false,
      description:
        'Administered on-premises server, backup, and local network operations while providing day-to-day systems maintenance and end-user technical support.',
      highlights: [
        'Configured, monitored, and verified scheduled backups and recovery workflows using Veeam Backup & Replication to protect critical company data.',
        'Administered Windows Server environments, user accounts, permissions, and routine system updates to maintain operational stability.',
        'Maintained local network infrastructure, physical connectivity, and endpoint troubleshooting across workstations and office devices.',
        'Diagnosed and resolved hardware, software, and connectivity incidents to minimize downtime and support daily team operations.',
        'Documented system configurations, backup schedules, and recurring support issues to streamline troubleshooting and maintenance.',
      ],
      skills: ['Veeam Backup & Replication'],
    },
  ],
};

export const experienceContentFa: ExperienceContent = {
  sectionIndex: '۰۲',
  sectionLabel: 'سوابق کاری',
  sectionTitle: 'تجربه‌های شغلی',
  sectionDescription:
    'سوابق عملی در زمینه زیرساخت، کابل‌کشی شبکه، مجازی‌سازی و مدیریت سیستم‌ها.',
  currentBadgeLabel: 'در حال همکاری',
  skillsUsedLabelPrefix: 'مهارت‌های به‌کاررفته در',
  entries: [
    {
      id: 'aco-battery-network-infrastructure-specialist',
      role: 'کارشناس شبکه و زیرساخت',
      company: 'ACO Battery',
      period: 'اسفند ۱۴۰۴ – تاکنون',
      duration: '۱۰ ماه',
      isCurrent: true,
      description:
        'مدیریت و پیاده‌سازی زیرساخت فیزیکی و بسترهای ارتباطی شبکه سازمانی.',
      highlights: [
        'ارائه پشتیبانی Help Desk برای رفع مشکلات سخت‌افزاری و اختلالات اتصال.',
        'نصب، پیکربندی و نگهداری تجهیزات فناوری اطلاعات و دستگاه‌های شبکه.',
        'تضمین عملکرد پایدار شبکه از طریق نگهداری دوره‌ای و عیب‌یابی مستمر.',
      ],
      skills: [
        'مجازی‌سازی',
        'Veeam Backup & Replication',
        'Windows Server',
      ],
    },
    {
      id: 'sarvpos-server-hardware-it-support-technician',
      role: 'تکنسین سخت‌افزار سرور و پشتیبانی IT',
      company: 'sarvpos.com',
      employmentType: 'پاره‌وقت',
      workMode: 'حضوری',
      location: 'ایران',
      period: 'آذر ۱۴۰۳ – آذر ۱۴۰۴',
      duration: '۱ سال و ۱ ماه',
      isCurrent: false,
      description:
        'پشتیبانی سخت‌افزاری و فنی از زیرساخت سرورهای داخلی شرکت و تجهیزات مرتبط.',
      highlights: [
        'عیب‌یابی و رفع مشکلات سخت‌افزاری سرورها، سیستم‌های کاری و تجهیزات جانبی.',
        'همکاری در نصب، راه‌اندازی، نگهداری سرورها و تعویض قطعات.',
        'پایش وضعیت تجهیزات و کمک به عیب‌یابی برای کاهش اختلال در سرویس‌ها.',
        'مشارکت در نگهداری تجهیزات اتاق سرور، کابل‌کشی و مستندسازی سخت‌افزارها.',
        'هماهنگی با تیم IT برای حفظ دسترس‌پذیری و پایداری سیستم‌های شرکت.',
        'اجرای رویه‌های پشتیبان‌گیری و حفاظت از داده‌ها و گزارش خطاهای بکاپ در صورت بروز.',
      ],
      skills: [],
    },
    {
      id: 'dics-group-system-administrator',
      role: 'مدیر سیستم (System Administrator)',
      company: 'Dics Group',
      employmentType: 'تمام‌وقت',
      workMode: 'حضوری',
      location: 'اردبیل',
      period: 'فروردین ۱۴۰۲ – فروردین ۱۴۰۴',
      duration: '۲ سال و ۱ ماه',
      isCurrent: false,
      description:
        'مدیریت سرورهای داخلی، عملیات پشتیبان‌گیری و شبکه محلی همراه با نگهداری روزمره سیستم‌ها و پشتیبانی فنی کاربران.',
      highlights: [
        'پیکربندی، پایش و بررسی بکاپ‌های زمان‌بندی‌شده و فرآیندهای بازیابی با Veeam Backup & Replication برای حفاظت از داده‌های حیاتی شرکت.',
        'مدیریت محیط‌های Windows Server، حساب‌های کاربری، سطوح دسترسی و به‌روزرسانی‌های دوره‌ای برای حفظ پایداری سیستم‌ها.',
        'نگهداری زیرساخت شبکه محلی، اتصالات فیزیکی و عیب‌یابی سیستم‌های کاربران و تجهیزات اداری.',
        'تشخیص و رفع اختلالات سخت‌افزاری، نرم‌افزاری و شبکه برای به حداقل رساندن قطعی و پشتیبانی از کار روزانه تیم.',
        'مستندسازی پیکربندی سیستم‌ها، زمان‌بندی بکاپ‌ها و مشکلات تکرارشونده برای تسریع عیب‌یابی و نگهداری.',
      ],
      skills: ['Veeam Backup & Replication'],
    },
  ],
};

export function getExperienceContent(language: Language): ExperienceContent {
  return language === 'fa' ? experienceContentFa : experienceContent;
}
