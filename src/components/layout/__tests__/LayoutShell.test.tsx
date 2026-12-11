import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { ScrollProgressTrace } from '@/components/layout/ScrollProgressTrace';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

describe('LayoutShell components', () => {
  it('ScrollProgressTrace renders aria-hidden and switches origin for LTR and RTL', () => {
    const { rerender } = render(<ScrollProgressTrace isRtl={false} />);
    const trace = screen.getByTestId('scroll-progress-trace');
    expect(trace).toHaveAttribute('aria-hidden', 'true');
    expect(trace.firstElementChild).toHaveClass('origin-left');

    rerender(<ScrollProgressTrace isRtl={true} />);
    expect(trace.firstElementChild).toHaveClass('origin-right');
  });

  it('SectionHeading renders index, label, title, description, and optional aside', () => {
    render(
      <SectionHeading
        index="01"
        label="About"
        title="Infrastructure Architecture"
        description="Lead summary copy"
        headingId="test-heading"
        aside={<span data-testid="heading-aside">NODE // 01</span>}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Infrastructure Architecture' })
    ).toHaveAttribute('id', 'test-heading');
    expect(screen.getByText('01 // About')).toBeInTheDocument();
    expect(screen.getByText('Lead summary copy')).toBeInTheDocument();
    expect(screen.getByTestId('heading-aside')).toHaveTextContent('NODE // 01');
  });

  it('Navbar renders brand initials, nav items, toggles, and CTA', () => {
    render(
      <ThemeProvider>
        <LanguageProvider>
          <Navbar
            brandInitials="AP"
            navItems={[
              { id: 'about', label: 'About', href: '#about' },
              { id: 'skills', label: 'Skills', href: '#skills' },
            ]}
            ctaLabel="Contact"
            ctaHref="#contact"
          />
        </LanguageProvider>
      </ThemeProvider>
    );

    expect(screen.getByText('AP')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '#about'
    );
    expect(screen.getByRole('link', { name: 'Skills' })).toHaveAttribute(
      'href',
      '#skills'
    );
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      '#contact'
    );
  });

  it('Footer renders oversized display signature, copyright, and back-to-top anchor', () => {
    render(
      <Footer
        name="Amir Pahlevanzadeh"
        builtWithLabel="Built with React"
        backToTopLabel="Back to top"
        copyrightSuffix="All rights reserved."
      />
    );

    expect(screen.getByTestId('footer-signature')).toHaveTextContent(
      'Amir Pahlevanzadeh'
    );
    expect(screen.getByText(/All rights reserved\./)).toBeInTheDocument();
    expect(screen.getByText('Built with React')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to top/i })).toHaveAttribute(
      'href',
      '#top'
    );
  });
});
