import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import {
  CertificationsExplorer,
  type HydratedCertificationEntry,
} from '@/components/sections/CertificationsExplorer';
import { certificationsContent } from '@/content/certifications';

const sampleEntries: HydratedCertificationEntry[] = [
  {
    slug: 'net-cert',
    title: 'Network Core Routing',
    issuer: 'Issuer One',
    issuerShort: 'I1',
    credentialType: 'Exam',
    credentialId: 'NET-001',
    category: 'networking',
    isFreeCourseCompletion: false,
    previewImagePath: '/certs/net-cert.png',
  },
  {
    slug: 'sec-cert',
    title: 'Security Hardening',
    issuer: 'Issuer Two',
    issuerShort: 'I2',
    credentialType: 'Exam',
    credentialId: 'SEC-002',
    category: 'security',
    isFreeCourseCompletion: false,
    previewImagePath: '/certs/sec-cert.png',
  },
];

describe('CertificationsExplorer', () => {
  it('filters certifications by category and opens detail modal', () => {
    render(
      <CertificationsExplorer
        entries={sampleEntries}
        categories={certificationsContent.categories}
        ui={certificationsContent.ui}
      />
    );

    expect(screen.getByText('Network Core Routing')).toBeInTheDocument();
    expect(screen.getByText('Security Hardening')).toBeInTheDocument();

    const securityFilter = screen.getByRole('button', { name: /Security/i });
    fireEvent.click(securityFilter);

    expect(screen.queryByText('Network Core Routing')).not.toBeInTheDocument();
    expect(screen.getByText('Security Hardening')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: certificationsContent.ui.viewDetailsLabel })
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText('SEC-002')).toBeInTheDocument();
  });

  it('omits preview image when previewImagePath is undefined', () => {
    const entriesWithoutImage: HydratedCertificationEntry[] = [
      { ...sampleEntries[0], previewImagePath: undefined },
    ];

    render(
      <CertificationsExplorer
        entries={entriesWithoutImage}
        categories={certificationsContent.categories}
        ui={certificationsContent.ui}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: certificationsContent.ui.viewDetailsLabel })
    );

    expect(
      screen.queryByAltText(/Network Core Routing/)
    ).not.toBeInTheDocument();
  });

  it('resets preview image error state when switching to another certification modal', () => {
    render(
      <CertificationsExplorer
        entries={sampleEntries}
        categories={certificationsContent.categories}
        ui={certificationsContent.ui}
      />
    );

    const viewButtons = screen.getAllByRole('button', {
      name: certificationsContent.ui.viewDetailsLabel,
    });

    // Open first modal and trigger image load error
    fireEvent.click(viewButtons[0]);
    const firstImg = screen.getByAltText(/Network Core Routing/);
    fireEvent.error(firstImg);
    expect(screen.queryByAltText(/Network Core Routing/)).not.toBeInTheDocument();

    // Close and open second modal -> preview image must render cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    fireEvent.click(viewButtons[1]);
    expect(screen.getByAltText(/Security Hardening/)).toHaveAttribute(
      'src',
      '/certs/sec-cert.png'
    );
  });

  it('omits credential ID row when credentialId is undefined', () => {
    const entriesWithoutId: HydratedCertificationEntry[] = [
      { ...sampleEntries[0], credentialId: undefined },
    ];

    render(
      <CertificationsExplorer
        entries={entriesWithoutId}
        categories={certificationsContent.categories}
        ui={certificationsContent.ui}
      />
    );

    expect(
      screen.queryByText(certificationsContent.ui.credentialIdLabel)
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: certificationsContent.ui.viewDetailsLabel })
    );

    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).queryByText(certificationsContent.ui.credentialIdLabel)
    ).not.toBeInTheDocument();
  });
});
