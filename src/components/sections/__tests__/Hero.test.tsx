import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Hero } from '@/components/sections/Hero';
import { siteConfig } from '@/content/site';

describe('Hero', () => {
  it('renders initials fallback when hasProfilePhoto is false', () => {
    render(<Hero hasProfilePhoto={false} hasResumeFile={false} />);

    expect(screen.getByText(siteConfig.identity.initials)).toBeInTheDocument();
    expect(
      screen.queryByAltText(`${siteConfig.identity.name} portrait`)
    ).not.toBeInTheDocument();
  });

  it('renders portrait img when hasProfilePhoto is true and falls back to initials on image error', () => {
    render(<Hero hasProfilePhoto={true} hasResumeFile={false} />);

    const img = screen.getByAltText(
      `${siteConfig.identity.name} portrait`
    ) as HTMLImageElement;
    expect(img).toHaveAttribute('src', siteConfig.links.profilePhoto);

    fireEvent.error(img);

    expect(
      screen.queryByAltText(`${siteConfig.identity.name} portrait`)
    ).not.toBeInTheDocument();
    expect(screen.getByText(siteConfig.identity.initials)).toBeInTheDocument();
  });

  it('renders responsive mobile portrait source only when hasProfilePhoto and hasMobilePhoto are true', () => {
    const { container, rerender } = render(
      <Hero hasProfilePhoto={true} hasMobilePhoto={true} hasResumeFile={false} />
    );

    const source = container.querySelector('picture source');
    expect(source).not.toBeNull();
    expect(source).toHaveAttribute('srcset', siteConfig.links.profilePhotoMobile);
    expect(source).toHaveAttribute('media', '(max-width: 767px)');

    const portraitFrame = source?.closest('picture')?.parentElement;
    expect(portraitFrame).toHaveClass('absolute', 'inset-0');

    rerender(
      <Hero hasProfilePhoto={true} hasMobilePhoto={false} hasResumeFile={false} />
    );
    expect(container.querySelector('picture source')).toBeNull();
  });

  it('renders full formal name, verified role context, location, and topology telemetry dock', () => {
    render(<Hero hasProfilePhoto={true} hasMobilePhoto={true} hasResumeFile={false} />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Amir Mohammad');
    expect(heading).toHaveTextContent('Pahlevanzadeh');
    expect(screen.getByText('Amir Mohammad')).toBeInTheDocument();
    expect(screen.getByText('Pahlevanzadeh')).toBeInTheDocument();
    expect(screen.getByText(siteConfig.identity.currentRoleBadge)).toBeInTheDocument();
    expect(screen.getByText(siteConfig.identity.location)).toBeInTheDocument();
    expect(screen.getByText('Core Network')).toBeInTheDocument();
    expect(screen.getByText('Virtualization')).toBeInTheDocument();
  });

  it('handles pointer movement safely without matchMedia in jsdom', () => {
    render(<Hero hasProfilePhoto={true} hasResumeFile={false} />);

    const section = screen.getByRole('region', { name: 'Introduction' });
    expect(() => {
      fireEvent.mouseMove(section, { clientX: 320, clientY: 180 });
      fireEvent.mouseLeave(section);
    }).not.toThrow();
  });

  it('hides Resume button when hasResumeFile is false', () => {
    render(<Hero hasProfilePhoto={false} hasResumeFile={false} />);

    expect(screen.queryByRole('link', { name: 'Resume' })).not.toBeInTheDocument();
  });
});
