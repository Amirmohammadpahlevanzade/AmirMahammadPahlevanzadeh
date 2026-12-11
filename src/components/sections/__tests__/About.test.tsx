import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { About } from '@/components/sections/About';
import { aboutContent, aboutContentFa } from '@/content/about';

describe('About section', () => {
  it('renders English narrative, At a Glance Bento cards, and all focus areas', () => {
    render(<About />);

    expect(
      screen.getByRole('heading', { name: aboutContent.sectionTitle })
    ).toBeInTheDocument();
    expect(screen.getByText(aboutContent.paragraphs[0])).toBeInTheDocument();

    for (const item of aboutContent.atAGlance) {
      expect(screen.getByText(item.label)).toBeInTheDocument();
      expect(screen.getByText(item.value)).toBeInTheDocument();
    }

    for (const area of aboutContent.focusAreas) {
      expect(screen.getByRole('button', { name: area })).toBeInTheDocument();
    }

    expect(screen.getByText('01.A')).toBeInTheDocument();
    expect(screen.getByText('01.B')).toBeInTheDocument();
    expect(screen.getByText('01.C')).toBeInTheDocument();
  });

  it('renders Persian copy in RTL LanguageProvider', () => {
    render(
      <LanguageProvider initialLanguage="fa">
        <About />
      </LanguageProvider>
    );

    expect(
      screen.getByRole('heading', { name: aboutContentFa.sectionTitle })
    ).toBeInTheDocument();
    expect(screen.getByText(aboutContentFa.paragraphs[0])).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'مجازی‌سازی' })
    ).toBeInTheDocument();
  });

  it('updates active telemetry readout when hovering or selecting a focus area chip', async () => {
    render(<About />);

    const targetArea = aboutContent.focusAreas[2];
    const chip = screen.getByRole('button', { name: targetArea });

    fireEvent.mouseEnter(chip);
    expect(screen.getByTestId('about-core-readout')).toHaveTextContent(
      targetArea
    );

    fireEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: /Interactive 3D network core/i })
      ).toBeInTheDocument();
    });
  });
});
