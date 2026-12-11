import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { Contact } from '@/components/sections/Contact';

describe('Contact', () => {
  it('renders all configured direct contact channels in English', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Contact />
      </LanguageProvider>
    );

    expect(
      screen.getByRole('link', { name: /Send an email/i })
    ).toHaveAttribute('href', 'mailto:amirpz.anonymous@gmail.com');

    expect(screen.getByRole('link', { name: /Mobile/i })).toHaveAttribute(
      'href',
      'tel:+989190962617'
    );

    const telegramLink = screen.getByRole('link', { name: /Telegram/i });
    expect(telegramLink).toHaveAttribute('href', 'https://t.me/+989190962617');
    expect(telegramLink).toHaveAttribute('target', '_blank');
    expect(telegramLink).toHaveAttribute('rel', 'noopener noreferrer');

    const whatsappLink = screen.getByRole('link', { name: /WhatsApp/i });
    expect(whatsappLink).toHaveAttribute('href', 'https://wa.me/989190962617');
    expect(whatsappLink).toHaveAttribute('target', '_blank');
    expect(whatsappLink).toHaveAttribute('rel', 'noopener noreferrer');

    const linkedInLink = screen.getByRole('link', {
      name: /Connect on LinkedIn/i,
    });
    expect(linkedInLink).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/amir-pahlevanzadeh-50484a454/'
    );
    expect(linkedInLink).toHaveAttribute('target', '_blank');

    const githubLink = screen.getByRole('link', { name: /GitHub/i });
    expect(githubLink).toHaveAttribute(
      'href',
      'https://github.com/Amirmohammadpahlevanzade'
    );
    expect(githubLink).toHaveAttribute('target', '_blank');
  });

  it('renders Persian labels and LTR values in RTL mode', () => {
    render(
      <LanguageProvider initialLanguage="fa">
        <Contact />
      </LanguageProvider>
    );

    expect(
      screen.getByRole('heading', { name: 'ارتباط با من' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /ارسال ایمیل/ })
    ).toHaveAttribute('href', 'mailto:amirpz.anonymous@gmail.com');
    expect(screen.getByRole('link', { name: /موبایل/ })).toHaveAttribute(
      'href',
      'tel:+989190962617'
    );
    expect(screen.getByRole('link', { name: /تلگرام/ })).toHaveAttribute(
      'href',
      'https://t.me/+989190962617'
    );
    expect(screen.getByRole('link', { name: /واتساپ/ })).toHaveAttribute(
      'href',
      'https://wa.me/989190962617'
    );
    expect(
      screen.getByRole('link', { name: /ارتباط در لینکدین/ })
    ).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/amir-pahlevanzadeh-50484a454/'
    );
    expect(screen.getByRole('link', { name: /گیت‌هاب/ })).toHaveAttribute(
      'href',
      'https://github.com/Amirmohammadpahlevanzade'
    );
  });

  it('renders the NOC transmission terminal and 3D signal beacon region', async () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Contact />
      </LanguageProvider>
    );

    expect(screen.getByText('SYS.TRANSMIT // DIRECT MESSAGE')).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: /3D signal beacon/i })
      ).toBeInTheDocument();
    });
  });

  it('wraps identity details and direct channels inside an active flex-col gap container', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Contact />
      </LanguageProvider>
    );

    const channelsHeading = screen.getByText('Direct Channels');
    const directParent = channelsHeading.parentElement?.parentElement;
    expect(directParent).toHaveClass('flex', 'flex-col', 'justify-between', 'gap-6');
  });

  it('places secondary channels in a 2-column grid without repeating the phone number', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <Contact />
      </LanguageProvider>
    );

    const telegramLink = screen.getByRole('link', { name: /Telegram/i });
    const linkedInLink = screen.getByRole('link', {
      name: /Connect on LinkedIn/i,
    });
    expect(telegramLink.parentElement).toHaveClass('grid', 'sm:grid-cols-2');
    expect(linkedInLink.parentElement).toBe(telegramLink.parentElement);

    // Phone number appears once on Mobile, not repeated on Telegram/WhatsApp
    expect(screen.getAllByText('+989190962617')).toHaveLength(1);
    expect(screen.getByText('amirpz.anonymous@gmail.com')).toBeInTheDocument();
  });
});
