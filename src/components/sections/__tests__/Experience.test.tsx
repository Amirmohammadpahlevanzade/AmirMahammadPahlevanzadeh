import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Experience } from '@/components/sections/Experience';

describe('Experience', () => {
  it('renders the ACO Battery work history entry and its highlights', () => {
    render(<Experience />);

    expect(
      screen.getByRole('heading', {
        name: 'Network and Infrastructure Specialist',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('ACO Battery')).toBeInTheDocument();
    expect(screen.getByText('Mar 2026 – Present')).toBeInTheDocument();
    expect(screen.getByText('10 mos')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Managing and implementing network cabling and physical infrastructure.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Providing Help Desk support to resolve hardware and connectivity issues.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Installing, configuring, and maintaining IT equipment and network devices.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Ensuring stable network performance through regular maintenance and troubleshooting.'
      )
    ).toBeInTheDocument();
  });

  it('renders the sarvpos.com work history entry and its highlights', () => {
    render(<Experience />);

    expect(
      screen.getByRole('heading', {
        name: 'Server Hardware & IT Support Technician',
      })
    ).toBeInTheDocument();
    expect(screen.getByText('sarvpos.com')).toBeInTheDocument();
    expect(screen.getByText('Part-time · On-site')).toBeInTheDocument();
    expect(screen.getByText('Iran')).toBeInTheDocument();
    expect(screen.getByText('Dec 2024 – Dec 2025')).toBeInTheDocument();
    expect(screen.getByText('1 yr 1 mo')).toBeInTheDocument();
    expect(
      screen.getByText(
        "Provided hardware and IT support for the company's on-premises server infrastructure and related equipment."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Diagnosed and resolved hardware issues affecting servers, workstations, and peripherals.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Followed backup and data-protection procedures and reported backup errors when identified.'
      )
    ).toBeInTheDocument();
  });

  it('renders the Dics Group System Administrator description and highlights', () => {
    render(<Experience />);

    expect(
      screen.getByRole('heading', { name: 'System Administrator' })
    ).toBeInTheDocument();
    expect(screen.getByText('Dics Group')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Administered on-premises server, backup, and local network operations while providing day-to-day systems maintenance and end-user technical support.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Configured, monitored, and verified scheduled backups and recovery workflows using Veeam Backup & Replication to protect critical company data.'
      )
    ).toBeInTheDocument();
  });

  it('renders timeline node indices, current badge, and skill chips', () => {
    render(<Experience />);

    expect(screen.getByText('NODE // 01')).toBeInTheDocument();
    expect(screen.getByText('NODE // 02')).toBeInTheDocument();
    expect(screen.getByText('NODE // 03')).toBeInTheDocument();
    expect(screen.getByText('Current')).toBeInTheDocument();
    expect(screen.getByText('Virtualization')).toBeInTheDocument();
    expect(screen.getByText('Windows Server')).toBeInTheDocument();
    expect(
      screen.getAllByText('Veeam Backup & Replication')
    ).toHaveLength(2);
  });
});
