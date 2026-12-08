export interface AtAGlanceItem {
  label: string;
  value: string;
}

export interface AboutContent {
  sectionIndex: string;
  sectionLabel: string;
  sectionTitle: string;
  /** Concise positioning line used in the Hero section */
  headlineSummary: string;
  /** Source bio paragraphs */
  paragraphs: string[];
  atAGlanceTitle: string;
  atAGlance: AtAGlanceItem[];
  focusAreasLabel: string;
  /** Derived strictly from the provided skills list */
  focusAreas: string[];
}

export const aboutContent: AboutContent = {
  sectionIndex: '01',
  sectionLabel: 'About',
  sectionTitle: 'Bridging Physical Infrastructure and Practical Support',
  headlineSummary:
    'Result-oriented IT Specialist bridging network infrastructure, physical connectivity, and reliable user support.',
  paragraphs: [
    'Result-oriented IT Specialist with expertise in both network infrastructure and technical support. I bridge the gap between physical connectivity and user support, ensuring that networks are not only well-wired but also fully functional and user-friendly.',
    // TODO: Paste the remaining full About text from LinkedIn here once available.
  ],
  atAGlanceTitle: 'At a Glance',
  atAGlance: [
    {
      label: 'Current Role',
      value: 'Network and Infrastructure Specialist at ACO Battery',
    },
    {
      label: 'Location',
      value: 'Iran',
    },
    {
      label: 'Education in Progress',
      value: "Master's Degree, Information Technology — Islamic Azad University",
    },
  ],
  focusAreasLabel: 'Focus Areas',
  focusAreas: [
    'Network Infrastructure',
    'Virtualization',
    'Windows Server',
    'Veeam Backup & Replication',
    'Network Troubleshooting',
    'Technical Support',
  ],
};
