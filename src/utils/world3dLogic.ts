export type WorldStationId = 'overview' | 'core' | 'cinebook' | 'netsentry' | 'securebank' | 'toolkit';

export interface WorldStationSpec {
  id: WorldStationId;
  code: string;
  label: string;
  title: string;
  subtitle: string;
  summary: string;
  stack: string[];
  linkLabel?: string;
  linkUrl?: string;
  cameraPosition: [number, number, number];
  lookAt: [number, number, number];
  anchorPosition: [number, number, number];
}

export const WORLD_STATIONS: WorldStationSpec[] = [
  {
    id: 'overview',
    code: '00',
    label: 'Overview',
    title: 'Anurag Tomar · 3D Studio',
    subtitle: 'Java Backend & Security-Aware Systems',
    summary:
      'Orbit the plaza or pick any station in the dock to inspect live 3D system models for CineBook AI, NetSentry, Secure Bank, and core engineering skills.',
    stack: ['Java 21', 'Spring Boot 3', 'MySQL', 'OWASP'],
    linkLabel: 'GitHub Profile',
    linkUrl: 'https://github.com/Anurag-gg04',
    cameraPosition: [12.5, 7.2, 13.5],
    lookAt: [0, 1.3, -1.2],
    anchorPosition: [0, 0, 0],
  },
  {
    id: 'core',
    code: '01',
    label: 'Identity Core',
    title: 'Anurag Tomar · Core',
    subtitle: 'DIT University · Expected May 2027',
    summary:
      'B.Tech Computer Science and Engineering student specialising in Cyber Security and Privacy, focused on deterministic backend APIs and data integrity.',
    stack: ['Dehradun, India', 'B.Tech CSE', 'CodeFusion Finalist', 'AlgoQuest 2026'],
    linkLabel: 'Email Anurag',
    linkUrl: 'mailto:tomaranurag724@gmail.com',
    cameraPosition: [4.2, 3.2, 5.2],
    lookAt: [0, 1.8, 0],
    anchorPosition: [0, 0, 0],
  },
  {
    id: 'cinebook',
    code: '02',
    label: 'CineBook AI',
    title: 'CineBook AI',
    subtitle: 'Concurrency-Safe Movie Ticketing Engine',
    summary:
      'Models auditorium seat inventory with MySQL transactions, pessimistic row locks, temporary holds, idempotency keys, and RabbitMQ/Redis coordination.',
    stack: ['Java 21', 'Spring Boot 3', 'MySQL', 'Redis', 'RabbitMQ', 'Docker'],
    linkLabel: 'View on GitHub',
    linkUrl: 'https://github.com/Anurag-gg04',
    cameraPosition: [-10.2, 3.8, 2.2],
    lookAt: [-6.4, 1.4, -2.4],
    anchorPosition: [-6.4, 0, -2.4],
  },
  {
    id: 'netsentry',
    code: '03',
    label: 'NetSentry',
    title: 'NetSentry',
    subtitle: 'Java Network-Flow Security Analyzer',
    summary:
      'Parses CSV and JSON flow logs, applies five deterministic detection rules (SYN port scans, anomalous ports, packet bursts, DNS beaconing, asymmetric ratios), and exports triage alerts.',
    stack: ['Java 17', 'Maven', 'REST API', 'JUnit 5'],
    linkLabel: 'Open Live Demo',
    linkUrl: 'https://netsentry-kl51.onrender.com/',
    cameraPosition: [10.4, 3.9, 2.1],
    lookAt: [6.4, 1.5, -2.4],
    anchorPosition: [6.4, 0, -2.4],
  },
  {
    id: 'securebank',
    code: '04',
    label: 'Secure Bank',
    title: 'Secure Bank Management System',
    subtitle: 'Core Java OOP & Auth Lockout State Machine',
    summary:
      'CLI banking simulator practising encapsulation, HashMap indexing, file persistence, SHA-256 PIN hashing (learning build), and 3-attempt account lockout.',
    stack: ['Java', 'OOP', 'HashMap', 'File I/O', 'SHA-256'],
    linkLabel: 'View Repository',
    linkUrl: 'https://github.com/Anurag-gg04/secure-bank-management-system',
    cameraPosition: [3.8, 3.4, -2.6],
    lookAt: [0, 1.6, -7.2],
    anchorPosition: [0, 0, -7.2],
  },
  {
    id: 'toolkit',
    code: '05',
    label: 'Stack & Credentials',
    title: 'Engineering Stack & Security Lab',
    subtitle: 'Backend Runtime + Vulnerability Inspection',
    summary:
      'Grounded across Java, SQL, Spring Security, Burp Suite, OWASP ZAP, OpenVAS, Nessus, and JUnit 5 verification discipline.',
    stack: ['Spring Security', 'JWT', 'Burp Suite', 'OWASP ZAP', 'OpenVAS', 'Nessus'],
    linkLabel: 'GitHub Profile',
    linkUrl: 'https://github.com/Anurag-gg04',
    cameraPosition: [0.4, 3.6, 9.6],
    lookAt: [0, 1.4, 4.4],
    anchorPosition: [0, 0, 4.4],
  },
];

export function getStationById(id: WorldStationId): WorldStationSpec {
  return WORLD_STATIONS.find((s) => s.id === id) ?? WORLD_STATIONS[0];
}

export function stepStationId(current: WorldStationId, direction: 1 | -1): WorldStationId {
  const index = WORLD_STATIONS.findIndex((s) => s.id === current);
  const safeIdx = index >= 0 ? index : 0;
  const nextIdx = (safeIdx + direction + WORLD_STATIONS.length) % WORLD_STATIONS.length;
  return WORLD_STATIONS[nextIdx].id;
}
