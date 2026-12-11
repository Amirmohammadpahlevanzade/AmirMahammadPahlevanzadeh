import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { Skills } from '@/components/sections/Skills';
import { skillsContent, skillsContentFa } from '@/content/skills';

describe('Skills section', () => {
  it('renders all 3 tier groups, L1-L3 markers, and all 20 verified skills in English', () => {
    render(<Skills />);

    expect(
      screen.getByRole('heading', { name: skillsContent.sectionTitle })
    ).toBeInTheDocument();

    for (const group of skillsContent.groups) {
      expect(
        screen.getByRole('heading', { name: group.title })
      ).toBeInTheDocument();
      for (const skill of group.skills) {
        expect(screen.getByText(skill)).toBeInTheDocument();
      }
    }

    expect(screen.getAllByText('L1').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('L2').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('L3').length).toBeGreaterThanOrEqual(1);
  });

  it('synchronizes tier filter tabs, keyboard-accessible card/legend focus toggles, reset button, and 3D viewport', async () => {
    render(<Skills />);

    const allButton = screen.getByRole('button', { name: 'All' });
    const networkingButton = screen.getByRole('button', {
      name: 'Networking & Support',
    });

    expect(allButton).toHaveAttribute('aria-pressed', 'true');
    expect(networkingButton).toHaveAttribute('aria-pressed', 'false');

    const readout = screen.getByTestId('stack-active-readout');
    expect(readout).toHaveTextContent('3 Tiers Active');

    const infrastructureCard = screen
      .getByRole('heading', { name: 'Infrastructure & Systems' })
      .closest('article');
    expect(infrastructureCard).not.toBeNull();

    // Hover highlights without stealing active selection
    fireEvent.mouseEnter(infrastructureCard as HTMLElement);
    expect(infrastructureCard).toHaveAttribute('data-highlighted', 'true');
    expect(readout).toHaveTextContent('Infrastructure & Systems');
    fireEvent.mouseLeave(infrastructureCard as HTMLElement);
    expect(readout).toHaveTextContent('3 Tiers Active');

    // Keyboard-accessible aria-pressed focus toggle inside Bento card
    const focusToggleBtn = screen.getByRole('button', {
      name: /Focus tier Infrastructure & Systems/i,
    });
    expect(focusToggleBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(focusToggleBtn);
    expect(focusToggleBtn).toHaveAttribute('aria-pressed', 'true');
    expect(infrastructureCard).toHaveAttribute('data-active', 'true');

    // All 20 skills remain rendered in DOM when filtered
    for (const group of skillsContent.groups) {
      for (const skill of group.skills) {
        expect(screen.getByText(skill)).toBeInTheDocument();
      }
    }

    // Bottom legend button carries aria-pressed and switches active layer
    const networkingLegendBtn = screen.getByRole('button', {
      name: /L2.*Networking & Support/i,
    });
    fireEvent.click(networkingLegendBtn);
    expect(networkingLegendBtn).toHaveAttribute('aria-pressed', 'true');
    expect(networkingButton).toHaveAttribute('aria-pressed', 'true');
    expect(readout).toHaveTextContent('Networking & Support');

    const networkingCard = screen
      .getByRole('heading', { name: 'Networking & Support' })
      .closest('article');
    expect(networkingCard).toHaveAttribute('data-active', 'true');

    // Reset button clears active selection
    fireEvent.click(screen.getByRole('button', { name: 'Reset layer' }));
    expect(allButton).toHaveAttribute('aria-pressed', 'true');
    expect(readout).toHaveTextContent('3 Tiers Active');

    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: /3D infrastructure stack/i })
      ).toBeInTheDocument();
    });
  });

  it('renders Persian RTL copy, Persian-numeral counts, and localized stack tabs', async () => {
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
    expect(screen.getAllByText('لایه ۱').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('لایه ۲').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('لایه ۳').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('۰۷ مهارت').length).toBe(2);
    expect(screen.getByText('۰۶ مهارت')).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: /پشته سه‌بعدی زیرساخت/i })
      ).toBeInTheDocument();
    });
  });
});
