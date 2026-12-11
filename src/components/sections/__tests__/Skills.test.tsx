import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { Skills } from '@/components/sections/Skills';
import { skillsContent, skillsContentFa } from '@/content/skills';

describe('Skills section', () => {
  it('renders all 3 skill groups and verified skills in English', () => {
    render(<Skills />);

    expect(
      screen.getByRole('heading', { name: skillsContent.sectionTitle })
    ).toBeInTheDocument();

    for (const group of skillsContent.groups) {
      expect(
        screen.getByRole('heading', { name: group.title })
      ).toBeInTheDocument();
    }

    expect(screen.getByText('Windows Server')).toBeInTheDocument();
    expect(screen.getByText('MikroTik RouterOS')).toBeInTheDocument();
    expect(screen.getByText('Problem Solving')).toBeInTheDocument();
  });

  it('toggles active cluster selection via synchronized selector buttons', async () => {
    render(<Skills />);

    const allButton = screen.getByRole('button', { name: 'All' });
    const networkingButton = screen.getByRole('button', {
      name: 'Networking & Support',
    });

    expect(allButton).toHaveAttribute('aria-pressed', 'true');
    expect(networkingButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(networkingButton);
    expect(networkingButton).toHaveAttribute('aria-pressed', 'true');
    expect(allButton).toHaveAttribute('aria-pressed', 'false');

    const networkingCard = screen
      .getByRole('heading', { name: 'Networking & Support' })
      .closest('article');
    expect(networkingCard).toHaveAttribute('data-active', 'true');

    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: /3D skills topology constellation/i })
      ).toBeInTheDocument();
    });
  });

  it('renders Persian RTL copy and localized cluster tabs', () => {
    render(
      <LanguageProvider initialLanguage="fa">
        <Skills />
      </LanguageProvider>
    );

    expect(
      screen.getByRole('heading', { name: skillsContentFa.sectionTitle })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'همه' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(
      screen.getByRole('button', { name: 'شبکه و پشتیبانی' })
    ).toBeInTheDocument();
    expect(screen.getByText('پیکربندی تجهیزات MikroTik')).toBeInTheDocument();
  });
});
