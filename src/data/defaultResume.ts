import { ResumeData } from '../types/resume';

export const IMAGE_PRESETS = [
  {
    label: 'Architectural Studio',
    url: '/src/assets/images/work_cloud_platform_1798552717519.jpg',
  },
  {
    label: 'Analytics Workspace',
    url: '/src/assets/images/work_fintech_app_1798552715206.jpg',
  },
  {
    label: 'Swiss Grid System',
    url: '/src/assets/images/work_design_system_1798552714709.jpg',
  },
  {
    label: 'Mobile Transit Interface',
    url: '/src/assets/images/work_mobile_product_1798552715711.jpg',
  },
];

export const DEFAULT_RESUME: ResumeData = {
  profile: {
    name: 'Shahid Ali',
    role: 'Product Engineer & Designer',
    location: 'New Delhi, India',
    availability: 'Open to Opportunities',
    headline: 'Crafting clear digital products built to endure.',
    bio: 'I design and engineer fast, accessible web applications—bridging systems thinking, crisp typography, and resilient full-stack architecture.',
    email: 'shahidali7862006@gmail.com',
    phone: '+91 98765 43210',
    website: 'shahidali.dev',
    heroImageUrl: '/src/assets/images/work_cloud_platform_1798552717519.jpg',
    heroImageAlt: 'Sunlit architectural design engineering studio desk with display and notebook',
    heroImageCaption: 'Studio workspace · Edit resume to upload your portrait',
    summaryForPrint:
      'Product-minded software engineer and interface designer focused on building reliable web applications, scalable design systems, and measurable user outcomes across TypeScript, React, and modern cloud infrastructure.',
  },
  socials: [
    { id: 'soc-1', label: 'GitHub', url: 'https://github.com' },
    { id: 'soc-2', label: 'LinkedIn', url: 'https://linkedin.com' },
    { id: 'soc-3', label: 'Portfolio', url: 'https://shahidali.dev' },
  ],
  metrics: [
    {
      id: 'm-1',
      value: '4+ yrs',
      label: 'Product & Engineering',
      detail: 'Web apps & design systems',
    },
    {
      id: 'm-2',
      value: '18',
      label: 'Shipped Releases',
      detail: 'Concept through production',
    },
    {
      id: 'm-3',
      value: '99.4%',
      label: 'Accessibility & Speed',
      detail: 'Core Web Vitals benchmark',
    },
    {
      id: 'm-4',
      value: '2026',
      label: 'Current Edition',
      detail: 'Updated curriculum vitae',
    },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Northstar Treasury Workspace',
      category: 'Product',
      year: '2026',
      role: 'Lead Product Engineer',
      client: 'Financial Operations Platform',
      summary:
        'A consolidated cash-flow, portfolio reporting, and multi-entity reconciliation console designed for finance teams replacing fragmented spreadsheets.',
      challenge:
        'Finance leads spent hours every morning exporting CSVs across four banking portals to verify liquidity before executive stand-ups.',
      outcome:
        'Reduced daily reconciliation time by 62% across 140+ team accounts and cut dashboard load times under 900ms using virtualized tabular views.',
      deliverables: ['React & TypeScript', 'Data Visualization', 'Design System', 'REST API Integration'],
      imageUrl: '/src/assets/images/work_fintech_app_1798552715206.jpg',
      featured: true,
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
    },
    {
      id: 'proj-2',
      title: 'Meridian Grid & Type System',
      category: 'Design',
      year: '2025',
      role: 'Design Systems Lead',
      client: 'Multi-Product SaaS Suite',
      summary:
        'A modular token architecture, typographic scale, and accessible component kit unifying three distinct web products under one visual language.',
      challenge:
        'Inconsistent spacing, duplicated CSS overrides, and divergent button patterns slowed feature delivery and caused accessibility regressions.',
      outcome:
        'Adopted by 24 engineers within one quarter, trimming UI regression bugs by 48% and cutting new page assembly time in half.',
      deliverables: ['Figma Tokens', 'WCAG AA Audit', 'Component Library', 'Documentation Site'],
      imageUrl: '/src/assets/images/work_design_system_1798552714709.jpg',
      featured: false,
      liveUrl: 'https://example.com',
    },
    {
      id: 'proj-3',
      title: 'Cadence Route & Schedule',
      category: 'Product',
      year: '2025',
      role: 'Full-Stack Designer',
      client: 'Urban Commute App',
      summary:
        'A calm mobile-first calendar companion pairing daily appointment planning with live commute windows and minimal glanceable typography.',
      challenge:
        'Busy professionals toggled between separate calendar and map apps repeatedly to figure out exact departure times between meetings.',
      outcome:
        'Reached 4.8 average rating across beta testers with 71% weekly retention over a 90-day pilot period.',
      deliverables: ['Interaction Design', 'Progressive Web App', 'Offline Caching', 'Prototyping'],
      imageUrl: '/src/assets/images/work_mobile_product_1798552715711.jpg',
      featured: false,
      liveUrl: 'https://example.com',
    },
    {
      id: 'proj-4',
      title: 'Atlas Deployment Pipeline',
      category: 'Engineering',
      year: '2024',
      role: 'Frontend Architect',
      client: 'Developer Infrastructure Tool',
      summary:
        'A zero-clutter build status explorer and release diff viewer built for high-frequency engineering teams shipping multiple times per day.',
      challenge:
        'Existing CI dashboards buried failing test traces inside nested accordion trees, increasing mean time to diagnose broken builds.',
      outcome:
        'Streamlined trace lookup to two clicks and lowered bundle payload by 41% through route-level code splitting and memoized log parsing.',
      deliverables: ['TypeScript Architecture', 'Performance Profiling', 'Keyboard Navigation', 'Testing Suite'],
      artworkVariant: 'grid-architecture',
      featured: true,
      repoUrl: 'https://github.com',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Frontend & Product Engineer',
      company: 'Independent Practice',
      location: 'New Delhi / Remote',
      period: '2024 — Present',
      summary:
        'Partnering with early-stage founders and product teams to ship core web platforms, design systems, and high-converting editorial launches.',
      highlights: [
        'Architected end-to-end React 19 and TypeScript applications with strict accessibility compliance and automated CI checks.',
        'Established shared design token pipelines bridging Figma libraries directly with Tailwind CSS stylesheets.',
        'Mentored junior developers on component composition, state modeling, and runtime performance profiling.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Software Engineer, Web Platform',
      company: 'Sample Product Studio',
      location: 'Bengaluru / Hybrid',
      period: '2022 — 2024',
      summary:
        'Owned core workflow views and responsive UI infrastructure for a B2B SaaS platform serving operations teams across Asia-Pacific.',
      highlights: [
        'Rebuilt the primary reporting workspace, improving Largest Contentful Paint from 3.4s to 1.1s across mid-tier devices.',
        'Delivered reusable form primitives, keyboard shortcuts, and print-ready PDF invoice templates used by 8,000+ monthly accounts.',
        'Collaborated directly with customer research leads to cut onboarding drop-off by 29% in two release cycles.',
      ],
    },
    {
      id: 'exp-3',
      role: 'UI Engineering Intern',
      company: 'Digital Craft Lab',
      location: 'New Delhi',
      period: '2021 — 2022',
      summary:
        'Built interactive prototypes, marketing sites, and component documentation while completing undergraduate computer science coursework.',
      highlights: [
        'Translated editorial brand guidelines into responsive web layouts with zero layout shift across desktop and mobile.',
        'Automated image optimization and semantic markup audits across 12 client website launches.',
      ],
    },
  ],
  skillGroups: [
    {
      id: 'sk-1',
      title: 'Engineering',
      items: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Express', 'REST APIs', 'SQL & PostgreSQL', 'HTML5 & CSS3'],
    },
    {
      id: 'sk-2',
      title: 'Product & Design',
      items: ['Interface Design', 'Design Systems', 'Typography', 'Wireframing', 'Accessibility (WCAG)', 'Responsive Layout', 'Prototyping'],
    },
    {
      id: 'sk-3',
      title: 'Tooling & Workflow',
      items: ['Tailwind CSS', 'Vite', 'Git & GitHub', 'Figma', 'Playwright', 'Performance Audits', 'Technical Writing'],
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Bachelor of Technology in Computer Science',
      institution: 'Your University Name',
      year: '2020 — 2024',
      location: 'New Delhi, India',
      detail: 'Relevant coursework: Data Structures, Algorithms, Operating Systems, Human-Computer Interaction, Database Systems.',
    },
    {
      id: 'edu-2',
      degree: 'Senior Secondary Certificate (Science & Mathematics)',
      institution: 'Your School Name',
      year: '2018 — 2020',
      location: 'New Delhi, India',
      detail: 'Graduated with honors in Mathematics, Physics, and Computer Science.',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Web Accessibility Foundations (WCAG 2.2)',
      issuer: 'W3C / Online Coursework',
      year: '2025',
    },
    {
      id: 'cert-2',
      name: 'Full-Stack Web Development Specialization',
      issuer: 'Accredited Program',
      year: '2023',
    },
  ],
};
