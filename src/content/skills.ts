export type SkillGroupIconName = 'server' | 'network' | 'wrench';

export interface SkillGroup {
  id: string;
  title: string;
  icon: SkillGroupIconName;
  skills: string[];
}

export interface SkillsContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  sectionDescription: string;
  groups: SkillGroup[];
}

export const skillsContent: SkillsContent = {
  sectionIndex: '03',
  sectionLabel: 'Skills',
  sectionTitle: 'Core Capabilities',
  sectionDescription:
    'Technical domains spanning systems administration, network operations, and user support.',
  groups: [
    {
      id: 'infrastructure-systems',
      title: 'Infrastructure & Systems',
      icon: 'server',
      skills: [
        'Windows Server',
        'Virtualization',
        'Veeam Backup & Replication',
        'Network Infrastructure',
      ],
    },
    {
      id: 'networking-support',
      title: 'Networking & Support',
      icon: 'network',
      skills: [
        'Network Troubleshooting',
        'Technical Support',
        'Help Desk Support',
      ],
    },
    {
      id: 'professional',
      title: 'Professional',
      icon: 'wrench',
      skills: ['Problem Solving'],
    },
  ],
};
