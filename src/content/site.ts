import type { Language } from '@/components/providers/LanguageProvider';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface HeroTelemetryNode {
  id: string;
  label: string;
  accent: 'primary' | 'secondary';
}

export interface SiteConfig {
  locale: Language;
  dir: 'ltr' | 'rtl';
  skipToContentLabel: string;
  identity: {
    /** Display name shown across the UI */
    name: string;
    /** Formal full name used in the Hero heading, metadata, and JSON-LD */
    formalName: string;
    initials: string;
    title: string;
    location: string;
    currentRoleBadge: string;
  };
  seo: {
    title: string;
    description: string;
    siteUrl: string;
  };
  links: {
    /** Optional — leave empty to hide the LinkedIn button */
    linkedinUrl: string;
    /** Optional — leave empty to hide the GitHub button */
    githubUrl: string;
    /** Optional — leave empty to hide the direct email link */
    email: string;
    /** Optional — leave empty to hide the mobile phone link */
    phone: string;
    /** Optional — phone number or URL/username for Telegram */
    telegram: string;
    /** Optional — phone number or URL for WhatsApp */
    whatsapp: string;
    /** Optional — path under /public (e.g. "/images/hero-portrait-wide.webp"); falls back to "AP" avatar if empty or missing */
    profilePhoto: string;
    /** Optional — mobile/portrait crop path under /public for <picture> art direction */
    profilePhotoMobile: string;
    /** Optional — path under /public (e.g. "/resume.pdf"); leave empty to hide resume download */
    resumeUrl: string;
  };
  navigation: {
    brandAriaLabel: string;
    primaryNavAriaLabel: string;
    mobileNavAriaLabel: string;
    mobileMenuTitle: string;
    openMenuAriaLabel: string;
    closeMenuAriaLabel: string;
    items: NavItem[];
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    ariaLabel: string;
    portraitAlt: string;
    sysNodePrefix: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    resumeLabel: string;
    locationLabel: string;
    currentRoleLabel: string;
    telemetryAriaLabel: string;
    telemetryNodes: HeroTelemetryNode[];
    scrollLabel: string;
    scrollAriaLabel: string;
  };
  contact: {
    sectionIndex: string;
    sectionLabel: string;
    sectionTitle: string;
    sectionDescription: string;
    directChannelsHeading: string;
    linkedInButtonLabel: string;
    githubButtonLabel: string;
    emailButtonLabel: string;
    phoneButtonLabel: string;
    telegramButtonLabel: string;
    whatsappButtonLabel: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      submitLabel: string;
      submittingLabel: string;
      successTitle: string;
      successMessage: string;
      errorTitle: string;
      resetButtonLabel: string;
      genericError: string;
      networkError: string;
      validation: {
        nameMin: string;
        nameMax: string;
        emailInvalid: string;
        emailMax: string;
        messageMin: string;
        messageMax: string;
      };
    };
  };
  footer: {
    builtWithLabel: string;
    backToTopLabel: string;
    copyrightSuffix: string;
  };
}

const SHARED_LINKS: SiteConfig['links'] = {
  linkedinUrl: 'https://www.linkedin.com/in/amir-pahlevanzadeh-50484a454/',
  githubUrl: 'https://github.com/Amirmohammadpahlevanzade',
  email: 'amirpz.anonymous@gmail.com',
  phone: '+989190962617',
  telegram: '+989190962617',
  whatsapp: '+989190962617',
  profilePhoto: '/images/hero-portrait-wide.webp',
  profilePhotoMobile: '/images/hero-portrait-mobile.webp',
  // TODO: Place your CV at /public/resume.pdf and set "/resume.pdf" — button is hidden while empty
  resumeUrl: '',
};

const SHARED_SITE_URL = import.meta.env.VITE_SITE_URL ?? '';

export const siteConfig: SiteConfig = {
  locale: 'en',
  dir: 'ltr',
  skipToContentLabel: 'Skip to main content',
  identity: {
    name: 'Amir Pahlevanzadeh',
    formalName: 'Amir Mohammad Pahlevanzadeh',
    initials: 'AP',
    title: 'Network Engineer',
    location: 'Iran - Ardabil',
    currentRoleBadge: 'Network & Infrastructure Specialist @ ACO Battery',
  },
  seo: {
    title: 'Amir Pahlevanzadeh — Network Engineer',
    description:
      'Personal portfolio of Amir Pahlevanzadeh, Network Engineer with expertise in network infrastructure, virtualization, systems administration, and technical support.',
    // TODO: Set your production domain (e.g. "https://amirpahlevanzadeh.com") or configure VITE_SITE_URL
    siteUrl: SHARED_SITE_URL,
  },
  links: SHARED_LINKS,
  navigation: {
    brandAriaLabel: 'Amir Pahlevanzadeh — Back to top',
    primaryNavAriaLabel: 'Primary navigation',
    mobileNavAriaLabel: 'Mobile navigation',
    mobileMenuTitle: 'Navigation',
    openMenuAriaLabel: 'Open navigation menu',
    closeMenuAriaLabel: 'Close navigation menu',
    items: [
      { id: 'about', label: 'About', href: '#about' },
      { id: 'experience', label: 'Experience', href: '#experience' },
      { id: 'skills', label: 'Skills', href: '#skills' },
      { id: 'certifications', label: 'Certifications', href: '#certifications' },
      { id: 'education', label: 'Education', href: '#education' },
      { id: 'contact', label: 'Contact', href: '#contact' },
    ],
    ctaLabel: 'Contact',
    ctaHref: '#contact',
  },
  hero: {
    ariaLabel: 'Introduction',
    portraitAlt: 'Amir Pahlevanzadeh portrait',
    sysNodePrefix: 'SYS.NODE // ',
    primaryCtaLabel: 'Get in touch',
    primaryCtaHref: '#contact',
    secondaryCtaLabel: 'View certifications',
    secondaryCtaHref: '#certifications',
    resumeLabel: 'Resume',
    locationLabel: 'Location',
    currentRoleLabel: 'Current role',
    telemetryAriaLabel: 'Core infrastructure domains',
    telemetryNodes: [
      { id: 'core', label: 'Core Network', accent: 'primary' },
      { id: 'virtualization', label: 'Virtualization', accent: 'secondary' },
      { id: 'security', label: 'Security', accent: 'primary' },
      { id: 'backup', label: 'Backup', accent: 'secondary' },
    ],
    scrollLabel: 'SCROLL // 01',
    scrollAriaLabel: 'Scroll to About section',
  },
  contact: {
    sectionIndex: '06',
    sectionLabel: 'Contact',
    sectionTitle: 'Get in Touch',
    sectionDescription:
      'Have a question regarding network infrastructure, systems administration, or collaboration? Send a message below.',
    directChannelsHeading: 'Direct Channels',
    linkedInButtonLabel: 'Connect on LinkedIn',
    githubButtonLabel: 'GitHub',
    emailButtonLabel: 'Send an email',
    phoneButtonLabel: 'Mobile',
    telegramButtonLabel: 'Telegram',
    whatsappButtonLabel: 'WhatsApp',
    form: {
      nameLabel: 'Name',
      namePlaceholder: 'Your full name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Write your message here...',
      submitLabel: 'Send message',
      submittingLabel: 'Sending...',
      successTitle: 'Message received',
      successMessage:
        'Thank you for reaching out. Your message has been recorded.',
      errorTitle: 'Unable to send message',
      resetButtonLabel: 'Send another message',
      genericError:
        'Something went wrong while sending your message. Please try again.',
      networkError:
        'A network error occurred while submitting the form. Please try again.',
      validation: {
        nameMin: 'Please enter your name (at least 2 characters).',
        nameMax: 'Name must be 100 characters or fewer.',
        emailInvalid: 'Please enter a valid email address.',
        emailMax: 'Email must be 160 characters or fewer.',
        messageMin: 'Please enter a message (at least 10 characters).',
        messageMax: 'Message must be 2,000 characters or fewer.',
      },
    },
  },
  footer: {
    builtWithLabel: 'Built with React',
    backToTopLabel: 'Back to top',
    copyrightSuffix: 'All rights reserved.',
  },
};

export const siteConfigFa: SiteConfig = {
  locale: 'fa',
  dir: 'rtl',
  skipToContentLabel: 'پرش به محتوای اصلی',
  identity: {
    name: 'امیرمحمد پهلوان‌زاده  ',
    formalName: 'امیرمحمد پهلوان‌زاده',
    initials: 'AP',
    title: 'مهندس شبکه',
    location: 'ایران - اردبیل',
    currentRoleBadge: 'کارشناس شبکه و زیرساخت @ ACO Battery',
  },
  seo: {
    title: 'امیر پهلوان‌زاده — مهندس شبکه',
    description:
      'وب‌سایت شخصی امیر پهلوان‌زاده، مهندس شبکه با تخصص در زیرساخت شبکه، مجازی‌سازی، مدیریت سیستم‌ها و پشتیبانی فنی.',
    siteUrl: SHARED_SITE_URL,
  },
  links: SHARED_LINKS,
  navigation: {
    brandAriaLabel: 'امیر پهلوان‌زاده — بازگشت به بالا',
    primaryNavAriaLabel: 'ناوبری اصلی',
    mobileNavAriaLabel: 'منوی موبایل',
    mobileMenuTitle: 'منو',
    openMenuAriaLabel: 'باز کردن منوی ناوبری',
    closeMenuAriaLabel: 'بستن منوی ناوبری',
    items: [
      { id: 'about', label: 'درباره من', href: '#about' },
      { id: 'experience', label: 'سوابق کاری', href: '#experience' },
      { id: 'skills', label: 'مهارت‌ها', href: '#skills' },
      { id: 'certifications', label: 'مدارک و دوره‌ها', href: '#certifications' },
      { id: 'education', label: 'تحصیلات', href: '#education' },
      { id: 'contact', label: 'تماس', href: '#contact' },
    ],
    ctaLabel: 'تماس با من',
    ctaHref: '#contact',
  },
  hero: {
    ariaLabel: 'معرفی',
    portraitAlt: 'تصویر پرتره امیر پهلوان‌زاده',
    sysNodePrefix: 'SYS.NODE // ',
    primaryCtaLabel: 'تماس با من',
    primaryCtaHref: '#contact',
    secondaryCtaLabel: 'مشاهده مدارک',
    secondaryCtaHref: '#certifications',
    resumeLabel: 'دریافت رزومه',
    locationLabel: 'موقعیت',
    currentRoleLabel: 'موقعیت فعلی',
    telemetryAriaLabel: 'حوزه‌های اصلی زیرساخت',
    telemetryNodes: [
      { id: 'core', label: 'زیرساخت شبکه', accent: 'primary' },
      { id: 'virtualization', label: 'مجازی‌سازی', accent: 'secondary' },
      { id: 'security', label: 'امنیت شبکه', accent: 'primary' },
      { id: 'backup', label: 'پشتیبان‌گیری', accent: 'secondary' },
    ],
    scrollLabel: 'اسکرول // ۰۱',
    scrollAriaLabel: 'رفتن به بخش درباره من',
  },
  contact: {
    sectionIndex: '۰۶',
    sectionLabel: 'تماس',
    sectionTitle: 'ارتباط با من',
    sectionDescription:
      'اگر درباره زیرساخت شبکه، مدیریت سیستم‌ها یا همکاری پروژه‌ای سوالی دارید، از طریق فرم زیر پیام بگذارید.',
    directChannelsHeading: 'راه‌های ارتباطی مستقیم',
    linkedInButtonLabel: 'ارتباط در لینکدین',
    githubButtonLabel: 'گیت‌هاب',
    emailButtonLabel: 'ارسال ایمیل',
    phoneButtonLabel: 'موبایل',
    telegramButtonLabel: 'تلگرام',
    whatsappButtonLabel: 'واتساپ',
    form: {
      nameLabel: 'نام و نام خانوادگی',
      namePlaceholder: 'نام کامل شما',
      emailLabel: 'ایمیل',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'پیام',
      messagePlaceholder: 'پیام خود را اینجا بنویسید...',
      submitLabel: 'ارسال پیام',
      submittingLabel: 'در حال ارسال...',
      successTitle: 'پیام شما دریافت شد',
      successMessage: 'ممنون که پیام گذاشتید. پیام شما با موفقیت ثبت شد.',
      errorTitle: 'خطا در ارسال پیام',
      resetButtonLabel: 'ارسال پیام جدید',
      genericError: 'هنگام ارسال پیام مشکلی پیش آمد. لطفاً دوباره تلاش کنید.',
      networkError: 'خطای شبکه رخ داد. لطفاً دوباره تلاش کنید.',
      validation: {
        nameMin: 'لطفاً نام خود را وارد کنید (حداقل ۲ حرف).',
        nameMax: 'نام نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.',
        emailInvalid: 'لطفاً یک نشانی ایمیل معتبر وارد کنید.',
        emailMax: 'نشانی ایمیل نمی‌تواند بیشتر از ۱۶۰ کاراکتر باشد.',
        messageMin: 'لطفاً پیام خود را بنویسید (حداقل ۱۰ کاراکتر).',
        messageMax: 'متن پیام نمی‌تواند بیشتر از ۲۰۰۰ کاراکتر باشد.',
      },
    },
  },
  footer: {
    builtWithLabel: 'ساخته‌شده با React',
    backToTopLabel: 'بازگشت به بالا',
    copyrightSuffix: 'تمامی حقوق محفوظ است.',
  },
};

export function getSiteConfig(language: Language): SiteConfig {
  return language === 'fa' ? siteConfigFa : siteConfig;
}
