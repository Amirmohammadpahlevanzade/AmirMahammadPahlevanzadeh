import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { Education } from '@/components/sections/Education';
import { educationContent, educationContentFa } from '@/content/education';

describe('Education section', () => {
  it('renders both degrees, institutions, periods, and statuses in English', () => {
    render(<Education />);

    expect(
      screen.getByRole('heading', { name: educationContent.sectionTitle })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: "Master's Degree, Information Technology",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: "Bachelor's Degree, Computer Engineering",
      })
    ).toBeInTheDocument();

    expect(screen.getByText('Islamic Azad University')).toBeInTheDocument();
    expect(screen.getByText('Payame Noor University')).toBeInTheDocument();
    expect(screen.getByText('Oct 2026 – Present')).toBeInTheDocument();
    expect(screen.getByText('Jan 2021 – Jan 2025')).toBeInTheDocument();
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('CHAMBER // 01')).toBeInTheDocument();
    expect(screen.getByText('CHAMBER // 02')).toBeInTheDocument();
  });

  it('renders Persian RTL copy and status labels', () => {
    render(
      <LanguageProvider initialLanguage="fa">
        <Education />
      </LanguageProvider>
    );

    expect(
      screen.getByRole('heading', { name: educationContentFa.sectionTitle })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'کارشناسی ارشد، فناوری اطلاعات',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('در حال تحصیل')).toBeInTheDocument();
    expect(screen.getByText('فارغ‌التحصیل')).toBeInTheDocument();
  });
});
