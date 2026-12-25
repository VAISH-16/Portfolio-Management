export interface ThinkingPrinciple {
  number: string;
  title: string;
  description: string;
}

export interface WorkingPrinciple {
  number: string;
  title: string;
  description: string;
}

export interface TeamValueItem {
  primary: string;
  over: string;
}

export interface EvolutionStage {
  index: number;
  label: string;
  period: string;
  headline: string;
  contribution: string;
  perspective: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  context: string;
  highlights: string[];
  technologies?: string[];
  scopeNote: string;
}

export interface CapabilityGroup {
  id: string;
  title: string;
  summary: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  specialization: string;
  institution: string;
  period: string;
  detail?: string;
  perspective: string;
}

export interface PortfolioImages {
  portrait: string;
  editorialDesk: string;
  strategyBoard: string;
  architectureLight: string;
}

export interface PortfolioProfile {
  name: string;
  initials: string;
  role: string;
  tagline: string;
  heroLabel: string;
  heroHeadline: string;
  heroCopy: string;
  descriptors: string[];
  differentiator: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
}

export interface PortfolioStoryContent {
  sectionTitle: string;
  paragraphs: string[];
  styleHeadline: string;
  valuesHeadline: string;
}

export interface PortfolioContactContent {
  sectionTitle: string;
  intro: string;
  footerClosing: string;
}

export interface PortfolioContent {
  images: PortfolioImages;
  profile: PortfolioProfile;
  story: PortfolioStoryContent;
  thinkingTitle: string;
  thinkingPrinciples: ThinkingPrinciple[];
  workingStyle: WorkingPrinciple[];
  teamValues: TeamValueItem[];
  evolutionStages: EvolutionStage[];
  experiences: ExperienceItem[];
  capabilityGroups: CapabilityGroup[];
  education: EducationItem[];
  focusAreas: string[];
  contact: PortfolioContactContent;
}

export const PORTFOLIO_IMAGES: PortfolioImages = {
  portrait: '/assets/aistudio/Gemini_Generated_Image_d87c02837a071162_a0bd8dfe.png',
  editorialDesk: '/src/assets/images/vaishnavi_roadmap_working_1798211482223.jpg',
  strategyBoard: '/src/assets/images/vaishnavi_boardroom_strategy_1798212921305.jpg',
  architectureLight: '/src/assets/images/vaishnavi_tech_collaboration_1798211481752.jpg',
};

export const PROFILE: PortfolioProfile = {
  name: 'Vaishnavi Salunkhe',
  initials: 'VS',
  role: 'IT Product & Project Manager',
  tagline: 'Where Business Vision Meets Technology Execution.',
  heroLabel: 'A Technology Management Professional',
  heroHeadline: 'Think Beyond Technology. Lead With Purpose.',
  heroCopy:
    'I bring together engineering understanding, product thinking and execution leadership to turn complex business requirements into practical technology solutions.',
  descriptors: [
    'Product Thinking',
    'IT Project Delivery',
    'Enterprise Technology',
    'Digital Transformation',
  ],
  differentiator:
    'I can understand the technology behind a solution while keeping sight of the business reason it exists.',
  email: 'salunkhevaishnavi2001@gmail.com',
  phone: '+91 9323158021',
  location: 'Mumbai, India',
  linkedin: 'https://www.linkedin.com/in/vaishnavi-salunkhe/',
  website: 'https://vaishnavisalunkhe.com/',
};

export const STORY_CONTENT: PortfolioStoryContent = {
  sectionTitle: 'Technology Is What I Work With. Problem-Solving Is How I Think.',
  paragraphs: [
    'I am a technology management professional with a foundation in Computer Engineering and an MBA in Data Science & Operations. My experience spans software engineering, enterprise systems, IT operations, product enhancements and technology delivery.',
    'Starting as a software developer gave me an inside view of how systems are architected and maintained. Over time, I moved closer to the questions behind the code: aligning stakeholders, simplifying workflows and ensuring technology initiatives deliver practical, lasting business outcomes.',
  ],
  styleHeadline: 'Clarity in Thinking. Ownership in Execution.',
  valuesHeadline: 'Great Work Is Rarely a Solo Achievement.',
};

export const THINKING_PRINCIPLES: ThinkingPrinciple[] = [
  {
    number: '01',
    title: 'Understand Before Solving',
    description:
      'I believe in understanding the actual business problem, existing workflows and user requirements before jumping into solutions.',
  },
  {
    number: '02',
    title: 'Think in Outcomes',
    description:
      'I look beyond task completion and consider how technology initiatives contribute to operational efficiency and business objectives.',
  },
  {
    number: '03',
    title: 'Balance Business & Technology',
    description:
      'I value solutions that are technically practical while remaining aligned with business priorities.',
  },
  {
    number: '04',
    title: 'Make Complexity Clear',
    description:
      'I believe in breaking complex requirements into clear priorities, actionable plans and achievable deliverables.',
  },
  {
    number: '05',
    title: 'Keep Improving',
    description:
      'I value feedback, continuous improvement and the ability to adapt when business needs evolve.',
  },
];

export const WORKING_STYLE: WorkingPrinciple[] = [
  {
    number: '01',
    title: 'Structured Thinking',
    description:
      'I prefer clear objectives, organised requirements and defined priorities before execution begins.',
  },
  {
    number: '02',
    title: 'Ownership & Accountability',
    description:
      'I believe commitments should have clear ownership and progress should be communicated transparently.',
  },
  {
    number: '03',
    title: 'Collaborative Leadership',
    description:
      'I value alignment between technical teams, management and business stakeholders.',
  },
  {
    number: '04',
    title: 'Adaptability',
    description:
      'I understand that priorities and requirements evolve. I aim to remain structured without becoming rigid.',
  },
  {
    number: '05',
    title: 'Clear Communication',
    description:
      'I believe good communication reduces ambiguity, improves collaboration and keeps execution moving.',
  },
  {
    number: '06',
    title: 'Continuous Improvement',
    description:
      'I look for opportunities to simplify workflows, improve systems and make processes more effective.',
  },
];

export const EVOLUTION_STAGES: EvolutionStage[] = [
  {
    index: 0,
    label: 'Computer Engineering',
    period: '2018–2022',
    headline: 'Building the Technical Foundation',
    contribution:
      'Bachelor of Engineering in Computer Engineering developed my structured approach to systems, software fundamentals and logical problem-solving.',
    perspective:
      'This stage taught me how software is designed from first principles — giving me lasting fluency when collaborating with engineering teams.',
  },
  {
    index: 1,
    label: 'Software Development',
    period: '2022–2024',
    headline: 'Understanding Architecture & Implementation',
    contribution:
      'Hands-on software development across enterprise telemetry and SaaS platforms shaped my practical understanding of product architecture, APIs and delivery realities.',
    perspective:
      'Working directly inside codebases alongside developers grounded my judgment about effort, dependencies, maintainability and release quality.',
  },
  {
    index: 2,
    label: 'Enterprise Software & Healthcare Technology',
    period: '2023–2026',
    headline: 'Delivery & Cross-Functional Coordination',
    contribution:
      'Contributing to healthcare CRM systems and modular SaaS ERP platforms deepened my experience coordinating requirements, integrations and operational workflows.',
    perspective:
      'Seeing how real operational teams depend on software shifted my focus from isolated features to end-to-end reliability and business fit.',
  },
  {
    index: 3,
    label: 'IT Management & Leadership',
    period: '2026–Present',
    headline: 'Business Alignment, Roadmaps & Operations',
    contribution:
      'Stepping into IT operations, ERP product enhancements, roadmap alignment and release coordination brought strategic thinking and team execution together.',
    perspective:
      'Paired with my ongoing MBA in Data Science & Operations, this chapter focuses on connecting business goals, people and practical technology delivery.',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'tempcon-lead',
    company: 'TEMPCon Express Private Limited',
    role: 'Assistant Manager – IT / IT Department Head',
    period: 'April 2026 – Present',
    context:
      'Leading IT operations and coordinating product enhancements for internal enterprise systems in alignment with operational needs.',
    highlights: [
      'Overseeing day-to-day IT operations and supporting dependable internal technology workflows.',
      'Guiding ERP product enhancements, feature planning and roadmap alignment with business priorities.',
      'Managing requirements discovery, release coordination and cross-functional stakeholder collaboration.',
      'Driving API integrations and process automation initiatives to streamline recurring operational work.',
    ],
    scopeNote:
      'Role encompasses departmental IT operations and company system initiatives delivered with cross-functional teams.',
  },
  {
    id: 'tempcon-dev',
    company: 'TEMPCon Express Private Limited',
    role: 'Software Developer',
    period: 'July 2024 – March 2026',
    context:
      'Contributed to the development, testing and deployment of the organisation’s modular SaaS ERP spanning core operational domains.',
    highlights: [
      'Developed features across operations, inventory and accounting modules within a modular SaaS ERP platform.',
      'Contributed to initiatives supporting a 40% operational efficiency improvement.',
      'Structured reusable application components contributing to a 60% improvement in code reusability.',
      'Handled REST API integrations, testing and production deployment workflows across Oracle and Cloudways.',
    ],
    technologies: ['React', 'Laravel', 'REST APIs', 'Oracle', 'Cloudways'],
    scopeNote:
      'Efficiency and reusability metrics reflect team and platform outcomes within the company’s ERP initiative.',
  },
  {
    id: 'balance-nutrition',
    company: 'Balance Nutrition',
    role: 'Software Developer',
    period: 'October 2023 – June 2024',
    context:
      'Worked on the company’s healthcare CRM and SaaS ecosystem supporting web and mobile application experiences.',
    highlights: [
      'Contributed to healthcare CRM feature development within a SaaS environment.',
      'Built and maintained application services using React.js, Node.js and Express.js.',
      'Implemented REST API integrations connecting backend workflows with Android and iOS applications.',
    ],
    technologies: ['React.js', 'Node.js', 'Express.js', 'REST APIs', 'Android & iOS'],
    scopeNote:
      'Individual engineering contribution to company-owned healthcare CRM and mobile platforms.',
  },
  {
    id: 'aniruddha-telemetry',
    company: 'Aniruddha Telemetry Systems',
    role: 'Software Developer',
    period: 'August 2022 – September 2023',
    context:
      'Participated in enterprise technology delivery across IoT fleet management and mining automation projects.',
    highlights: [
      'Contributed to enterprise software delivery for IoT fleet management and mining automation solutions.',
      'Led coordination across a team of four developers during project implementation.',
      'Gained enterprise client exposure through company engagements with GMR Group, Jindal Power and Vedanta.',
    ],
    technologies: ['IoT Systems', 'Fleet Management', 'Enterprise Delivery'],
    scopeNote:
      'Client references reflect enterprise project exposure delivered as part of Aniruddha Telemetry Systems.',
  },
];

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    id: 'product',
    title: 'Product Management',
    summary: 'Translating real operational problems into clear, prioritized software direction.',
    items: [
      'Requirements Discovery',
      'Product Thinking',
      'Feature Prioritisation',
      'Roadmap Alignment',
      'Business Analysis',
      'Workflow Optimisation',
    ],
  },
  {
    id: 'project',
    title: 'Project & Program Management',
    summary: 'Bringing structure, predictability and transparent communication to execution.',
    items: [
      'IT Project Delivery',
      'Agile Methodologies',
      'SDLC',
      'Project Planning',
      'Delivery Coordination',
      'Release Management',
      'Stakeholder Management',
    ],
  },
  {
    id: 'technology',
    title: 'Technology Management',
    summary: 'Keeping enterprise platforms dependable, connected and aligned with evolving operations.',
    items: [
      'ERP & SaaS Management',
      'IT Operations',
      'System Integration',
      'API-Driven Solutions',
      'Process Automation',
      'Digital Transformation',
    ],
  },
  {
    id: 'technical',
    title: 'Technical Foundation',
    summary: 'Hands-on familiarity that enables clear technical conversations with engineering teams.',
    items: [
      'React.js',
      'Laravel',
      'Node.js',
      'Express.js',
      'REST APIs',
      'Oracle',
      'Cloudways',
    ],
  },
  {
    id: 'leadership',
    title: 'Leadership & Collaboration',
    summary: 'Aligning developers, management and business stakeholders around shared outcomes.',
    items: [
      'Cross-Functional Team Leadership',
      'Team Coordination',
      'Business-Technology Alignment',
      'Communication',
      'Execution Management',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: 'MBA',
    specialization: 'Data Science & Operations',
    institution: 'Narsee Monjee Institute of Management Studies',
    period: 'January 2025 – January 2027',
    perspective:
      'Data Science & Operations expands my perspective towards analytical thinking, operational efficiency and business decision-making.',
  },
  {
    degree: 'Bachelor of Engineering',
    specialization: 'Computer Engineering',
    institution: "Padmabhushan Vasantdada Patil Pratishthan's College of Engineering",
    period: 'June 2018 – May 2022',
    detail: 'CGPA: 8.36',
    perspective:
      'Computer Engineering gave me an understanding of how technology is developed — building the foundation for pragmatic technical leadership.',
  },
];

export const TEAM_VALUES: TeamValueItem[] = [
  { primary: 'Clarity', over: 'confusion' },
  { primary: 'Ownership', over: 'excuses' },
  { primary: 'Collaboration', over: 'silos' },
  { primary: 'Progress', over: 'perfection' },
  { primary: 'Learning', over: 'assumptions' },
  { primary: 'Outcomes', over: 'activity' },
];

export const FOCUS_AREAS: string[] = [
  'Product Management',
  'IT Project Management',
  'IT Program Management',
  'Enterprise Technology',
  'Digital Transformation',
];

export const CONTACT_CONTENT: PortfolioContactContent = {
  sectionTitle: 'Have a Meaningful Challenge in Mind?',
  intro:
    "I'm always open to connecting with people who are building, improving and rethinking the way technology creates value.",
  footerClosing: 'Thoughtfully built. Purposefully driven.',
};

export const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
  images: PORTFOLIO_IMAGES,
  profile: PROFILE,
  story: STORY_CONTENT,
  thinkingTitle: 'Good Technology Starts With Better Questions.',
  thinkingPrinciples: THINKING_PRINCIPLES,
  workingStyle: WORKING_STYLE,
  teamValues: TEAM_VALUES,
  evolutionStages: EVOLUTION_STAGES,
  experiences: EXPERIENCES,
  capabilityGroups: CAPABILITY_GROUPS,
  education: EDUCATION,
  focusAreas: FOCUS_AREAS,
  contact: CONTACT_CONTENT,
};
