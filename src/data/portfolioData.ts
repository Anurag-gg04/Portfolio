export interface CaseStudyField {
  label: string;
  body: string;
}

export interface PortfolioProject {
  id: 'cinebook' | 'netsentry' | 'secure-bank';
  index: string;
  category: string;
  title: string;
  titleItalic?: string;
  subtitle: string;
  badgeContext: string;
  lede: string;
  problem: string;
  role: string;
  process: string;
  solution: string;
  outcomeLabel: string;
  outcome: string;
  securityNote?: string;
  technologies: string[];
  linkLabel: string;
  linkUrl: string;
  track: 'backend' | 'security' | 'core-java';
  motionIdentity: string;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  summary: string;
  items: string[];
  relatedSteps: number[];
}

export interface WorkflowStep {
  step: number;
  code: string;
  title: string;
  detail: string;
  artifact: string;
}

export interface RecognitionItem {
  index: string;
  title: string;
  issuer: string;
  focus: string;
}

export interface JourneyMilestone {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export type FaqCategory = 'projects' | 'engineering' | 'availability';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Anurag Tomar',
  wordmark: 'Anurag Tomar',
  monogram: 'AT',
  email: 'tomaranurag724@gmail.com',
  githubUrl: 'https://github.com/Anurag-gg04',
  location: 'Dehradun, India',
  university: 'DIT University',
  degree: 'B.Tech in Computer Science and Engineering',
  specialisation: 'Specialisation: Cyber Security and Privacy',
  graduationWindow: 'Aug 2023 — May 2027',
  expectedGraduation: 'Expected May 2027',
  headlineLead: 'I build the',
  headlineAccent: 'systems',
  headlineTail: 'behind useful software.',
  intro:
    "I'm Anurag Tomar — a Computer Science student focused on Java backend engineering and security-aware applications. I like working where APIs, data, and edge cases have to agree.",
  quietDetail: 'Good software is a thousand small decisions made with care.',
};

export const CAPABILITY_RIBBON = [
  'Java',
  'Spring Boot',
  'REST APIs',
  'MySQL Transactions',
  'Application Security',
  'Concurrency Control',
  'JUnit 5 Testing',
];

export const PROJECTS: PortfolioProject[] = [
  {
    id: 'cinebook',
    index: '01',
    category: 'Booking System',
    title: 'CineBook',
    titleItalic: 'AI',
    subtitle: 'Java 21 · Spring Boot 3 · Personal Project',
    badgeContext: 'Seat Reservation Concurrency',
    lede: 'A full-stack movie ticket booking platform built around a tricky problem: keeping seat reservations correct when requests compete.',
    problem:
      'Two customers should never walk away with the same seat, even when they try to book it at nearly the same time.',
    role: 'Full-stack project development across booking APIs, reservation logic, and browser-based flows.',
    process:
      'Model the booking states and keep the shared seat state authoritative at the database layer.',
    solution:
      'MySQL transactions, pessimistic row locks, temporary holds, idempotency keys, and test-mode payment handling.',
    outcomeLabel: 'Outcome · No public metric claimed',
    outcome:
      'A full booking path from discovery and showtimes to seat selection, booking history, and payment testing, with server-side protection against duplicate reservations.',
    technologies: [
      'Java 21',
      'Spring Boot 3',
      'MySQL',
      'Spring Security',
      'JWT',
      'Redis',
      'RabbitMQ',
      'Docker',
    ],
    linkLabel: 'GitHub profile',
    linkUrl: 'https://github.com/Anurag-gg04',
    track: 'backend',
    motionIdentity: 'Diagonal Shutter Wipe + Interactive Row-Lock Contention Sim',
  },
  {
    id: 'netsentry',
    index: '02',
    category: 'Security Tooling',
    title: 'NetSentry',
    subtitle: 'Java 17 · REST API · Live Demo',
    badgeContext: 'Network Flow Analysis',
    lede: 'A Java network-flow analyzer that turns CSV and JSON records into signals an operator can inspect and follow up.',
    problem:
      'Raw connection records are difficult to scan manually when suspicious patterns are spread across many events.',
    role: 'Java analyzer, REST API, and browser-dashboard implementation.',
    process:
      'Parse CSV and JSON flow records, validate inputs, and evaluate each record against clear detection rules.',
    solution:
      'Five detections plus alert filtering, correlation, JSON/CSV exports, JUnit 5 tests, and an incident desk.',
    outcomeLabel: 'Outcome · No public benchmark claimed',
    outcome:
      'A Java tool that turns network-flow records into reviewable alerts, exportable reports, and trackable incident cases.',
    technologies: ['Java 17', 'Maven', 'REST API', 'HTML', 'CSS', 'JavaScript', 'JUnit 5'],
    linkLabel: 'Open live demo',
    linkUrl: 'https://netsentry-kl51.onrender.com/',
    track: 'security',
    motionIdentity: '3D Perspective Unfold + Interactive Detection Rule Inspector',
  },
  {
    id: 'secure-bank',
    index: '03',
    category: 'Core Java',
    title: 'Secure Bank',
    titleItalic: 'Management System',
    subtitle: 'Java · Object-Oriented Design · Learning Build',
    badgeContext: 'Authentication & State Persistence',
    lede: 'A command-line banking application for practising object-oriented design, authentication, transaction handling, and persistent data.',
    problem:
      'Account operations need clear rules for authentication, transfers, balances, and transaction history.',
    role: 'Core Java application design and implementation.',
    process:
      'Separate account models, transaction data, banking operations, and persistence responsibilities.',
    solution:
      'HashMap account lookup, file I/O, PIN checks, and account lockout after repeated failed attempts.',
    outcomeLabel: 'Outcome · Learning build',
    outcome:
      'A command-line banking app with account types, transfers, and persisted transaction history. It is a learning project, not production banking software.',
    securityNote:
      'PIN hashing is demonstrated with SHA-256 for learning. This is not production-grade password storage and the project is not a real banking system.',
    technologies: [
      'Java',
      'OOP',
      'HashMap',
      'File I/O',
      'SHA-256',
      'Exception handling',
    ],
    linkLabel: 'View repository',
    linkUrl: 'https://github.com/Anurag-gg04/secure-bank-management-system',
    track: 'core-java',
    motionIdentity: 'Aperture Iris Reveal + Interactive Lockout State Machine',
  },
];

export const ABOUT_SECTION = {
  eyebrow: 'About',
  headingLead: 'Curiosity gets me started.',
  headingAccent: 'Systems thinking',
  headingTail: 'keeps me going.',
  leadParagraph:
    "I'm pursuing a B.Tech in Computer Science and Engineering at DIT University, specialising in Cyber Security and Privacy.",
  paragraphs: [
    'I enjoy understanding what sits beneath an interface: how a request moves through an application, how a database responds, and which edge cases can quietly turn into bugs. Most of my project work centres on Java, backend development, and security-aware engineering.',
    'I learn by making things, testing assumptions, and going back to the code when the first solution is not good enough.',
  ],
};

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'dit-university',
    period: 'Aug 2023 — May 2027 (Expected)',
    role: 'B.Tech in Computer Science & Engineering',
    organization: 'DIT University · Cyber Security & Privacy',
    location: 'Dehradun, India',
    summary:
      'Building computer science depth across data structures, operating systems, relational databases, and application security.',
    highlights: [
      'Specialising in Cyber Security and Privacy alongside Java backend architecture.',
      'Focusing project work on database concurrency, clean API contracts, and edge-case testing.',
    ],
    stack: ['Java', 'MySQL', 'DSA', 'OWASP Standards', 'Linux/Unix'],
  },
  {
    id: 'competitions',
    period: 'Competitive & Applied Engineering',
    role: 'CodeFusion Finalist & AlgoQuest 2026 Participant',
    organization: 'Manipal University Jaipur / Engineering Competitions',
    location: 'Algorithmic Problem Solving',
    summary:
      'Testing algorithmic clarity, complexity trade-offs, and debugging speed under strict competition time constraints.',
    highlights: [
      'Finalist at CodeFusion Coding Competition (Manipal University Jaipur).',
      'Active problem-solving practice in AlgoQuest 2026 focusing on data structures and edge-case correctness.',
    ],
    stack: ['Java', 'C', 'Complexity Analysis', 'Debugging'],
  },
  {
    id: 'credentials',
    period: 'Security & Language Verification',
    role: 'Cybersecurity Virtual Experience & Core Certifications',
    organization: 'Commonwealth Bank (Forage) · HackerRank',
    location: 'Applied Practice',
    summary:
      'Structured security exercises and language verification complementing independent full-stack and backend builds.',
    highlights: [
      'Completed Commonwealth Bank Cybersecurity Virtual Experience Program on Forage covering incident thinking.',
      'Verified Java Basics & CSS Basics credentials through HackerRank.',
    ],
    stack: ['Incident Triage', 'Burp Suite', 'OWASP ZAP', 'JUnit 5'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    index: '01',
    title: 'Languages',
    summary: 'Core programming and query languages used across backend services and tooling.',
    items: ['Java', 'JavaScript', 'C', 'SQL'],
    relatedSteps: [1, 3, 4],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend & Web',
    summary: 'Frameworks, relational persistence, messaging, and containerization.',
    items: [
      'Spring Boot',
      'Spring Security',
      'JWT',
      'REST APIs',
      'MySQL',
      'Redis',
      'RabbitMQ',
      'Docker',
      'HTML5',
      'CSS3',
    ],
    relatedSteps: [2, 3, 5],
  },
  {
    id: 'security',
    index: '03',
    title: 'Security',
    summary: 'Application vulnerability testing, threat awareness, and inspection tools.',
    items: [
      'Vulnerability assessment',
      'OWASP standards',
      'Burp Suite',
      'OWASP ZAP',
      'OpenVAS',
      'Nessus',
    ],
    relatedSteps: [1, 4, 5],
  },
  {
    id: 'foundations',
    index: '04',
    title: 'Engineering Foundations',
    summary: 'Data structures, verification discipline, and Unix-based build tooling.',
    items: [
      'Data structures & algorithms',
      'OOP',
      'Complexity analysis',
      'Debugging',
      'JUnit 5',
      'Git',
      'GitHub',
      'Maven',
      'Linux/Unix',
    ],
    relatedSteps: [1, 2, 3, 4],
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: 1,
    code: '01',
    title: 'Understand the behaviour',
    detail: 'Write down the requirement, constraints, and failure cases.',
    artifact: 'Boundary & failure matrix',
  },
  {
    step: 2,
    code: '02',
    title: 'Model the moving parts',
    detail: 'Choose boundaries for data, services, and responsibilities.',
    artifact: 'State & schema contract',
  },
  {
    step: 3,
    code: '03',
    title: 'Build the smallest useful slice',
    detail: 'Implement the core path before polishing the edges.',
    artifact: 'Working end-to-end path',
  },
  {
    step: 4,
    code: '04',
    title: 'Test what can go wrong',
    detail: 'Validate input, check state changes, and revisit assumptions.',
    artifact: 'JUnit & edge-case checks',
  },
  {
    step: 5,
    code: '05',
    title: 'Document the trade-offs',
    detail: 'Make limitations visible instead of hiding them.',
    artifact: 'Clear engineering notes',
  },
];

export const RECOGNITION_ITEMS: RecognitionItem[] = [
  {
    index: '01',
    title: 'Cybersecurity Virtual Experience Program',
    issuer: 'Commonwealth Bank / Forage',
    focus: 'Applied security analysis & incident thinking',
  },
  {
    index: '02',
    title: 'Java Basics & CSS Basics',
    issuer: 'HackerRank',
    focus: 'Core language & styling verification',
  },
  {
    index: '03',
    title: 'CodeFusion Coding Competition — Finalist',
    issuer: 'Manipal University Jaipur',
    focus: 'Algorithmic problem solving under time constraints',
  },
  {
    index: '04',
    title: 'AlgoQuest 2026',
    issuer: 'Participant',
    focus: 'Data structures & competitive engineering',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'cinebook-locking',
    category: 'projects',
    question: 'How does CineBook AI prevent double-booked seats under concurrent traffic?',
    answer:
      'Seat state is kept authoritative inside MySQL transactions using pessimistic row locks, paired with temporary holds and idempotency keys so competing checkout requests cannot claim the same seat twice.',
  },
  {
    id: 'netsentry-rules',
    category: 'projects',
    question: 'What kind of traffic does NetSentry analyze, and is there a live demo?',
    answer:
      'NetSentry ingests CSV and JSON network-flow records, validates inputs, and evaluates five detection rules (such as port scans, unusual ports, burst rates, and beaconing) with alert filtering, JSON/CSV exports, JUnit 5 tests, and a live hosted demo.',
  },
  {
    id: 'secure-bank-scope',
    category: 'projects',
    question: 'Why does Secure Bank Management System include a security disclaimer?',
    answer:
      'It is a Core Java CLI learning build focused on OOP boundaries, HashMap account lookup, File I/O persistence, and 3-attempt PIN lockout. SHA-256 PIN hashing is used strictly for demonstration rather than production password storage.',
  },
  {
    id: 'primary-stack',
    category: 'engineering',
    question: 'What technologies do you reach for first when starting a backend service?',
    answer:
      'Java (17/21) and Spring Boot for structured APIs and domain logic, MySQL for transactional consistency, Spring Security + JWT for auth boundaries, and JUnit 5 to lock down edge cases early.',
  },
  {
    id: 'availability-roles',
    category: 'availability',
    question: 'What roles or collaborations are you open to right now?',
    answer:
      'I am pursuing my B.Tech CSE (Cyber Security & Privacy) at DIT University (expected May 2027) and am open to entry-level software engineering internships, Java backend projects, and thoughtful technical collaboration.',
  },
];
