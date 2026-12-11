import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  LanguageProvider,
  useLanguage,
} from '@/components/providers/LanguageProvider';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { Hero } from '@/components/sections/Hero';
import { Experience } from '@/components/sections/Experience';
import { CertificationsExplorer } from '@/components/sections/CertificationsExplorer';
import { ContactForm } from '@/components/sections/ContactForm';
import { getCertificationsContent } from '@/content/certifications';
import { getSiteConfig } from '@/content/site';

function LanguageProbe() {
  const { language, dir } = useLanguage();
  return (
    <span data-testid="lang-probe">
      {language}:{dir}
    </span>
  );
}

describe('LanguageProvider & Bilingual RTL Support', () => {
  afterEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    vi.restoreAllMocks();
  });

  it('defaults to English (ltr) and switches to Persian (rtl) via LanguageToggle', () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
        <LanguageProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('lang-probe')).toHaveTextContent('en:ltr');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');

    fireEvent.click(
      screen.getByRole('button', { name: 'Switch language to Persian' })
    );

    expect(screen.getByTestId('lang-probe')).toHaveTextContent('fa:rtl');
    expect(document.documentElement.lang).toBe('fa');
    expect(document.documentElement.dir).toBe('rtl');
    expect(window.localStorage.getItem('lang')).toBe('fa');

    fireEvent.click(
      screen.getByRole('button', { name: 'تغییر زبان به انگلیسی' })
    );

    expect(screen.getByTestId('lang-probe')).toHaveTextContent('en:ltr');
    expect(window.localStorage.getItem('lang')).toBe('en');
  });

  it('reads saved language from localStorage and supports ?lang=fa URL param', () => {
    window.localStorage.setItem('lang', 'fa');

    const { unmount } = render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('lang-probe')).toHaveTextContent('fa:rtl');
    unmount();

    window.localStorage.setItem('lang', 'en');
    window.history.replaceState({}, '', '/?lang=fa');

    render(
      <LanguageProvider>
        <LanguageProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('lang-probe')).toHaveTextContent('fa:rtl');
  });

  it('renders Persian Hero and Experience copy and mirrors Hero portrait when language is fa', () => {
    render(
      <LanguageProvider initialLanguage="fa">
        <Hero hasProfilePhoto={true} hasResumeFile={false} />
        <Experience />
      </LanguageProvider>
    );

    const portrait = screen.getByAltText('تصویر پرتره امیر پهلوان‌زاده');
    expect(portrait.closest('picture')).toHaveClass('-scale-x-100');
    expect(screen.getByText('CORE // L3')).toHaveAttribute('text-anchor', 'end');

    expect(screen.getByText('امیرمحمد')).toBeInTheDocument();
    expect(screen.getByText('پهلوان‌زاده')).toBeInTheDocument();
    expect(screen.getByText('زیرساخت شبکه')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'تجربه‌های شغلی' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'کارشناس شبکه و زیرساخت' })
    ).toBeInTheDocument();
  });

  it('formats certification dates in Jalali calendar when language is fa', () => {
    const faCerts = getCertificationsContent('fa');

    render(
      <LanguageProvider initialLanguage="fa">
        <CertificationsExplorer
          entries={faCerts.entries.filter(
            (entry) => entry.slug === 'lian-linux-essentials'
          )}
          categories={faCerts.categories}
          ui={faCerts.ui}
        />
      </LanguageProvider>
    );

    // 2024-10-20 corresponds to 29 Mehr 1403 in Jalali calendar
    expect(screen.getByText(/۲۹ مهر ۱۴۰۳/)).toBeInTheDocument();
  });

  it('validates ContactForm with Persian messages when language is fa', async () => {
    const faSite = getSiteConfig('fa');

    render(
      <LanguageProvider initialLanguage="fa">
        <ContactForm labels={faSite.contact.form} />
      </LanguageProvider>
    );

    fireEvent.click(
      screen.getByRole('button', { name: faSite.contact.form.submitLabel })
    );

    await waitFor(() => {
      expect(
        screen.getByText(faSite.contact.form.validation.nameMin)
      ).toBeInTheDocument();
    });
  });
});
