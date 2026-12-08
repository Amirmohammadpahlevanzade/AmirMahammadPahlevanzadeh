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

  it('hides Resume button when hasResumeFile is false', () => {
    render(<Hero hasProfilePhoto={false} hasResumeFile={false} />);

    expect(screen.queryByRole('link', { name: 'Resume' })).not.toBeInTheDocument();
  });
});
