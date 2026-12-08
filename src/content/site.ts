export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface SiteConfig {
  locale: string;
  dir: 'ltr' | 'rtl';
  identity: {
    /** Display name shown across the UI */
    name: string;
    /** Formal full name used only in metadata and JSON-LD */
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
    /** Optional — leave empty to hide the direct email link */
    email: string;
    /** Optional — path under /public (e.g. "/images/profile.jpg"); falls back to "AP" avatar if empty or missing */
    profilePhoto: string;
    /** Optional — path under /public (e.g. "/resume.pdf"); leave empty to hide resume download */
    resumeUrl: string;
  };
  navigation: {
    brandAriaLabel: string;
    items: NavItem[];
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    locationLabel: string;
    currentRoleLabel: string;
  };
  contact: {
    sectionIndex: string;
    sectionLabel: string;
    sectionTitle: string;
    sectionDescription: string;
    directChannelsHeading: string;
    linkedInButtonLabel: string;
    emailButtonLabel: string;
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
    };
  };
  footer: {
    builtWithLabel: string;
    backToTopLabel: string;
    copyrightSuffix: string;
  };
}

export const siteConfig: SiteConfig = {
  locale: 'en',
  dir: 'ltr',
  identity: {
    name: 'Amir Pahlevanzadeh',
    formalName: 'Amir Mohammad Pahlevanzadeh',
    initials: 'AP',
    title: 'Network Engineer',
    location: 'Iran',
    currentRoleBadge: 'Network & Infrastructure Specialist @ ACO Battery',
  },
  seo: {
    title: 'Amir Pahlevanzadeh — Network Engineer',
    description:
      'Personal portfolio of Amir Pahlevanzadeh, Network Engineer with expertise in network infrastructure, virtualization, systems administration, and technical support.',
    // TODO: Set your production domain (e.g. "https://amirpahlevanzadeh.com") or configure VITE_SITE_URL
    siteUrl: import.meta.env.VITE_SITE_URL ?? '',
  },
  links: {
    // TODO: Add your LinkedIn profile URL (e.g. "https://www.linkedin.com/in/your-handle") — button is hidden while empty
    linkedinUrl: '',
    // TODO: Add your public contact email address (e.g. "hello@yourdomain.com") — button is hidden while empty
    email: '',
    // TODO: Place your portrait at /public/images/profile.jpg and set "/images/profile.jpg" — initials avatar ("AP") is shown while empty or missing
    profilePhoto: '/images/profile.jpg',
    // TODO: Place your CV at /public/resume.pdf and set "/resume.pdf" — button is hidden while empty
    resumeUrl: '',
  },
  navigation: {
    brandAriaLabel: 'Amir Pahlevanzadeh — Back to top',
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
    primaryCtaLabel: 'Get in touch',
    primaryCtaHref: '#contact',
    secondaryCtaLabel: 'View certifications',
    secondaryCtaHref: '#certifications',
    locationLabel: 'Location',
    currentRoleLabel: 'Current role',
  },
  contact: {
    sectionIndex: '06',
    sectionLabel: 'Contact',
    sectionTitle: 'Get in Touch',
    sectionDescription:
      'Have a question regarding network infrastructure, systems administration, or collaboration? Send a message below.',
    directChannelsHeading: 'Direct Channels',
    linkedInButtonLabel: 'Connect on LinkedIn',
    emailButtonLabel: 'Send an email',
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
    },
  },
  footer: {
    builtWithLabel: 'Built with React',
    backToTopLabel: 'Back to top',
    copyrightSuffix: 'All rights reserved.',
  },
};
