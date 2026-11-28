import { PROJECTS, type FaqCategory, type FaqItem, type PortfolioProject } from '../data/portfolioData';

export type ProjectTrackFilter = 'all' | 'backend' | 'security' | 'core-java';
export type FaqFilter = 'all' | FaqCategory;

export function filterProjectsByTrack(
  projects: PortfolioProject[],
  track: ProjectTrackFilter,
): PortfolioProject[] {
  if (track === 'all') {
    return projects;
  }
  return projects.filter((project) => project.track === track);
}

export function filterFaqsByCategory(items: FaqItem[], category: FaqFilter): FaqItem[] {
  if (category === 'all') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

// --- CineBook AI: Authoritative Row-Lock & Concurrency Simulation ---

export type SeatStatus = 'available' | 'held' | 'booked';

export interface SeatRecord {
  id: string;
  row: string;
  col: number;
  status: SeatStatus;
  holder: string | null;
  lockVersion: number;
}

export interface ContentionResult {
  seats: SeatRecord[];
  winner: 'Request A' | 'Request B' | null;
  blockedRequest: 'Request A' | 'Request B' | null;
  idempotencyKey: string;
  logMessage: string;
}

export function createSeatGrid(): SeatRecord[] {
  const rows = ['A', 'B', 'C'];
  const seats: SeatRecord[] = [];
  for (const row of rows) {
    for (let col = 1; col <= 4; col += 1) {
      const id = `${row}${col}`;
      const preBooked = id === 'A2' || id === 'B3';
      seats.push({
        id,
        row,
        col,
        status: preBooked ? 'booked' : 'available',
        holder: preBooked ? 'Confirmed' : null,
        lockVersion: preBooked ? 2 : 1,
      });
    }
  }
  return seats;
}

export function attemptSeatHold(
  seats: SeatRecord[],
  seatId: string,
  requester: string,
): { seats: SeatRecord[]; acquired: boolean; reason: string } {
  const target = seats.find((seat) => seat.id === seatId);
  if (!target) {
    return { seats, acquired: false, reason: `Seat ${seatId} does not exist.` };
  }
  if (target.status !== 'available') {
    return {
      seats,
      acquired: false,
      reason: `Row lock rejected for ${seatId}: already ${target.status} (${target.holder ?? 'locked'}).`,
    };
  }
  const updated = seats.map((seat) =>
    seat.id === seatId
      ? {
          ...seat,
          status: 'held' as const,
          holder: requester,
          lockVersion: seat.lockVersion + 1,
        }
      : seat,
  );
  return {
    seats: updated,
    acquired: true,
    reason: `SELECT ... FOR UPDATE acquired lock on ${seatId} for ${requester}.`,
  };
}

export function simulateConcurrentContention(
  seats: SeatRecord[],
  seatId: string,
): ContentionResult {
  const firstAttempt = attemptSeatHold(seats, seatId, 'Request A');
  const key = `idem_${seatId}_v${firstAttempt.seats.find((s) => s.id === seatId)?.lockVersion ?? 1}`;

  if (!firstAttempt.acquired) {
    return {
      seats,
      winner: null,
      blockedRequest: 'Request A',
      idempotencyKey: key,
      logMessage: `Both Request A and Request B rejected on ${seatId}: seat state is already ${
        seats.find((s) => s.id === seatId)?.status ?? 'unavailable'
      }.`,
    };
  }

  // Request B arrives 2ms later against the locked row
  const secondAttempt = attemptSeatHold(firstAttempt.seats, seatId, 'Request B');
  return {
    seats: secondAttempt.seats,
    winner: 'Request A',
    blockedRequest: 'Request B',
    idempotencyKey: key,
    logMessage: `Request A acquired pessimistic row lock on ${seatId}. Request B was blocked cleanly (409 Conflict).`,
  };
}

export function confirmSeatBooking(seats: SeatRecord[], seatId: string): SeatRecord[] {
  return seats.map((seat) =>
    seat.id === seatId && seat.status === 'held'
      ? {
          ...seat,
          status: 'booked',
          holder: 'Confirmed',
          lockVersion: seat.lockVersion + 1,
        }
      : seat,
  );
}

// --- NetSentry: Network Flow Detection & Rule Filtering ---

export type FlowRuleId =
  | 'all'
  | 'port-scan'
  | 'burst-rate'
  | 'unusual-port'
  | 'beaconing'
  | 'payload-spike';

export interface FlowRecord {
  id: string;
  sourceIp: string;
  destPort: number;
  protocol: 'TCP' | 'UDP';
  packets: number;
  rule: Exclude<FlowRuleId, 'all'>;
  severity: 'High' | 'Medium' | 'Review';
  summary: string;
}

export const SAMPLE_FLOW_RECORDS: FlowRecord[] = [
  {
    id: 'FL-104',
    sourceIp: '192.168.14.28',
    destPort: 22,
    protocol: 'TCP',
    packets: 148,
    rule: 'port-scan',
    severity: 'High',
    summary: 'Sequential SYN probes across 18 host ports within 4s window.',
  },
  {
    id: 'FL-109',
    sourceIp: '10.0.4.71',
    destPort: 4444,
    protocol: 'TCP',
    packets: 64,
    rule: 'unusual-port',
    severity: 'High',
    summary: 'Outbound session established on non-standard service port 4444.',
  },
  {
    id: 'FL-115',
    sourceIp: '172.16.8.19',
    destPort: 443,
    protocol: 'TCP',
    packets: 920,
    rule: 'burst-rate',
    severity: 'Medium',
    summary: 'Sustained packet-rate burst exceeding baseline interval threshold.',
  },
  {
    id: 'FL-122',
    sourceIp: '192.168.14.92',
    destPort: 53,
    protocol: 'UDP',
    packets: 42,
    rule: 'beaconing',
    severity: 'Review',
    summary: 'Periodic fixed-interval DNS queries matching beacon cadence.',
  },
  {
    id: 'FL-130',
    sourceIp: '10.0.9.15',
    destPort: 8080,
    protocol: 'TCP',
    packets: 410,
    rule: 'payload-spike',
    severity: 'Medium',
    summary: 'Asymmetric outbound byte ratio flagged for incident desk triage.',
  },
];

export function filterFlowsByRule(
  flows: FlowRecord[],
  rule: FlowRuleId,
): FlowRecord[] {
  if (rule === 'all') {
    return flows;
  }
  return flows.filter((flow) => flow.rule === rule);
}

// --- Secure Bank Management System: PIN Lockout & Transfer Rules ---

export interface BankAccountState {
  accountId: string;
  balance: number;
  failedAttempts: number;
  locked: boolean;
  demoPinHash: string;
  ledger: string[];
}

export const INITIAL_BANK_STATE: BankAccountState = {
  accountId: 'ACC-2041',
  balance: 14500,
  failedAttempts: 0,
  locked: false,
  demoPinHash: 'sha256:4821',
  ledger: ['INIT +14500.00 (File I/O Restored)'],
};

export function verifyPinAttempt(
  state: BankAccountState,
  enteredPin: string,
): { nextState: BankAccountState; authenticated: boolean; message: string } {
  if (state.locked) {
    return {
      nextState: state,
      authenticated: false,
      message: 'Account locked after 3 failed PIN attempts. Reset session to continue.',
    };
  }
  const normalizedHash = `sha256:${enteredPin.trim()}`;
  if (normalizedHash === state.demoPinHash) {
    return {
      nextState: {
        ...state,
        failedAttempts: 0,
        ledger: [...state.ledger, 'AUTH OK (SHA-256 demo check passed)'],
      },
      authenticated: true,
      message: 'PIN verified via HashMap account lookup.',
    };
  }

  const nextFailures = state.failedAttempts + 1;
  const shouldLock = nextFailures >= 3;
  return {
    nextState: {
      ...state,
      failedAttempts: nextFailures,
      locked: shouldLock,
      ledger: [
        ...state.ledger,
        shouldLock
          ? 'AUTH LOCKED (3 consecutive invalid PIN attempts)'
          : `AUTH FAIL (${nextFailures}/3 attempts)`,
      ],
    },
    authenticated: false,
    message: shouldLock
      ? '3 failed attempts reached — account locked to protect balance.'
      : `Invalid PIN (${nextFailures}/3). Account locks on 3rd failure.`,
  };
}

export function executeTransfer(
  state: BankAccountState,
  amount: number,
): { nextState: BankAccountState; ok: boolean; message: string } {
  if (state.locked) {
    return {
      nextState: state,
      ok: false,
      message: 'Transfer blocked: account is locked.',
    };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      nextState: state,
      ok: false,
      message: 'Transfer amount must be positive.',
    };
  }
  if (amount > state.balance) {
    return {
      nextState: state,
      ok: false,
      message: 'Insufficient balance for requested transfer.',
    };
  }
  const updatedBalance = state.balance - amount;
  return {
    nextState: {
      ...state,
      balance: updatedBalance,
      ledger: [
        ...state.ledger,
        `TRANSFER -${amount.toFixed(2)} -> Bal ${updatedBalance.toFixed(2)} (Persisted)`,
      ],
    },
    ok: true,
    message: `Transferred ${amount.toFixed(2)} and wrote updated record to file ledger.`,
  };
}

export function resolveMotionMode(prefersReducedMotion: boolean, forceAutoStart: boolean): {
  enableComplexMotion: boolean;
  skipPreloader: boolean;
} {
  return {
    enableComplexMotion: !prefersReducedMotion,
    skipPreloader: prefersReducedMotion || forceAutoStart,
  };
}

export function getProjectById(id: PortfolioProject['id']): PortfolioProject {
  return PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
}
