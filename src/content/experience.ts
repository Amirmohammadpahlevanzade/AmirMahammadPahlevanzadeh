export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  employmentType?: string;
  workMode?: string;
  location?: string;
  period: string;
  duration?: string;
  isCurrent: boolean;
  description?: string;
  skills: string[];
}

export interface ExperienceContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  currentBadgeLabel: string;
  entries: ExperienceEntry[];
}

export const experienceContent: ExperienceContent = {
  sectionIndex: '02',
  sectionLabel: 'Experience',
  sectionTitle: 'Work History',
  sectionDescription:
    'Hands-on infrastructure, network cabling, virtualization, and systems administration roles.',
  currentBadgeLabel: 'Current',
  entries: [
    {
      id: 'aco-battery-network-infrastructure-specialist',
      role: 'Network and Infrastructure Specialist',
      company: 'ACO Battery',
      period: 'Mar 2026 – Present',
      isCurrent: true,
      // TODO: Paste the remaining full role description from LinkedIn once available.
      description:
        'Managing and implementing network cabling and physical infrastructure.',
      skills: [
        'Virtualization',
        'Veeam Backup & Replication',
        'Windows Server',
      ],
    },
    {
      id: 'dics-group-system-administrator',
      role: 'System Administrator',
      company: 'Dics Group',
      employmentType: 'Full-time',
      workMode: 'On-site',
      location: 'Ardebil',
      period: 'Apr 2023 – Apr 2025',
      duration: '2 yrs 1 mo',
      isCurrent: false,
      skills: ['Veeam Backup & Replication'],
    },
  ],
};
