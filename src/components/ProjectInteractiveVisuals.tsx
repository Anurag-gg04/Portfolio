import { useState } from 'react';
import { Lock, RotateCcw, ShieldAlert, Unlock } from 'lucide-react';
import {
  attemptSeatHold,
  confirmSeatBooking,
  createSeatGrid,
  executeTransfer,
  filterFlowsByRule,
  INITIAL_BANK_STATE,
  SAMPLE_FLOW_RECORDS,
  simulateConcurrentContention,
  verifyPinAttempt,
  type BankAccountState,
  type FlowRuleId,
  type SeatRecord,
} from '../utils/portfolioLogic';

/**
 * Project 01 Interactive Workbench: CineBook AI Pessimistic Row-Lock Simulator
 */
export function CinebookVisual() {
  const [seats, setSeats] = useState<SeatRecord[]>(() => createSeatGrid());
  const [selectedSeat, setSelectedSeat] = useState<string>('A1');
  const [log, setLog] = useState<string>(
    'Select an available seat and simulate competing checkout requests.',
  );

  const handleSeatClick = (seat: SeatRecord) => {
    setSelectedSeat(seat.id);
    if (seat.status === 'available') {
      const res = attemptSeatHold(seats, seat.id, 'Session 1');
      setSeats(res.seats);
      setLog(res.reason);
    } else if (seat.status === 'held') {
      setLog(`Seat ${seat.id} is currently held by ${seat.holder} (row lock v${seat.lockVersion}).`);
    } else {
      setLog(`Seat ${seat.id} is already booked and committed.`);
    }
  };

  const handleSimulateRace = () => {
    const res = simulateConcurrentContention(seats, selectedSeat);
    setSeats(res.seats);
    setLog(res.logMessage);
  };

  const handleConfirm = () => {
    const target = seats.find((s) => s.id === selectedSeat);
    if (!target || target.status !== 'held') {
      setLog(`Select or hold an available seat first before confirming ${selectedSeat}.`);
      return;
    }
    setSeats(confirmSeatBooking(seats, selectedSeat));
    setLog(`Committed transaction for ${selectedSeat}. Seat persisted as booked.`);
  };

  const handleReset = () => {
    setSeats(createSeatGrid());
    setSelectedSeat('A1');
    setLog('Seat grid reset to initial database snapshot.');
  };

  return (
    <div
      data-project-visual="cinebook"
      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] overflow-hidden flex flex-col"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/80">
        <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
          Illustrative Flow · Row-Lock Simulator
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-4">
        <div className="text-center py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tech text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
          Auditorium Screen · Target {selectedSeat}
        </div>

        {/* 3x4 Interactive Seat Matrix */}
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Interactive theatre seats">
          {seats.map((seat) => {
            const isSelected = seat.id === selectedSeat;
            const statusStyles =
              seat.status === 'booked'
                ? 'bg-[var(--bg-surface-alt)] text-[var(--text-muted)] border-[var(--border-hairline)] opacity-55'
                : seat.status === 'held'
                  ? 'bg-[var(--accent-secondary)]/15 text-[var(--text-primary)] border-[var(--accent-secondary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--accent-primary)]';

            return (
              <button
                key={seat.id}
                type="button"
                onClick={() => handleSeatClick(seat)}
                aria-pressed={isSelected}
                aria-label={`Seat ${seat.id}, ${seat.status}`}
                className={`min-w-0 rounded-lg px-1 sm:px-2 py-2.5 border text-xs font-mono-tech font-medium transition-transform active:scale-95 flex flex-col items-center gap-0.5 ${statusStyles} ${
                  isSelected ? 'ring-1 ring-[var(--accent-primary)]' : ''
                }`}
              >
                <span>{seat.id}</span>
                <span className="text-[9px] sm:text-[10px] uppercase opacity-75 truncate max-w-full">
                  {seat.status}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateRace}
            className="px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] font-mono-tech text-[11px] font-semibold uppercase tracking-wider hover:bg-[var(--accent-highlight)] transition-colors whitespace-nowrap"
          >
            Simulate concurrent request
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap"
          >
            Confirm booking
          </button>
        </div>

        <p
          aria-live="polite"
          className="rounded-lg font-mono-tech text-xs text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 leading-relaxed"
        >
          &gt; {log}
        </p>
      </div>
    </div>
  );
}

/**
 * Project 02 Interactive Workbench: NetSentry Network-Flow Rule Inspector
 */
const RULE_TABS: Array<{ id: FlowRuleId; label: string }> = [
  { id: 'all', label: 'All rules' },
  { id: 'port-scan', label: 'Port scan' },
  { id: 'unusual-port', label: 'Unusual port' },
  { id: 'burst-rate', label: 'Burst rate' },
  { id: 'beaconing', label: 'Beaconing' },
];

export function NetSentryVisual() {
  const [activeRule, setActiveRule] = useState<FlowRuleId>('all');
  const filteredFlows = filterFlowsByRule(SAMPLE_FLOW_RECORDS, activeRule);
  const headerLabel =
    activeRule === 'all'
      ? 'Five detection rules active'
      : `Filter: ${RULE_TABS.find((t) => t.id === activeRule)?.label ?? activeRule}`;

  return (
    <div
      data-project-visual="netsentry"
      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] overflow-hidden flex flex-col"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/80">
        <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)] font-medium">
          {headerLabel}
        </span>
        <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
          Illustrative Flow · {filteredFlows.length} flagged
        </span>
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-4">
        {/* Schematic Signal Pipeline */}
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
          <svg
            viewBox="0 0 420 76"
            className="w-full h-auto"
            role="img"
            aria-label="Diagram of CSV and JSON flow records moving through parser and detection rules into reviewable alerts"
          >
            <line
              x1="56"
              y1="38"
              x2="176"
              y2="38"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <line x1="244" y1="38" x2="364" y2="38" stroke="var(--accent-primary)" strokeWidth="1.5" />
            <rect x="8" y="20" rx="6" width="76" height="36" fill="var(--bg-void)" stroke="var(--border-strong)" />
            <text
              x="46"
              y="42"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10"
              fontFamily="JetBrains Mono"
            >
              CSV / JSON
            </text>
            <rect x="164" y="16" rx="6" width="94" height="44" fill="var(--bg-void)" stroke="var(--accent-primary)" />
            <text
              x="211"
              y="35"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10"
              fontFamily="JetBrains Mono"
            >
              5 RULES
            </text>
            <text
              x="211"
              y="49"
              textAnchor="middle"
              fill="var(--accent-primary)"
              fontSize="9"
              fontFamily="JetBrains Mono"
            >
              ANALYZER
            </text>
            <rect x="332" y="20" rx="6" width="80" height="36" fill="var(--bg-void)" stroke="var(--border-strong)" />
            <text
              x="372"
              y="42"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="10"
              fontFamily="JetBrains Mono"
            >
              INCIDENTS
            </text>
          </svg>
        </div>

        {/* Rule Filter Tabs */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter network flow alerts">
          {RULE_TABS.map((tab) => {
            const active = activeRule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRule(tab.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-lg font-mono-tech text-[11px] uppercase tracking-wider border transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)] font-semibold'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Alert Queue Table */}
        <div className="rounded-lg flex flex-col divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          {filteredFlows.map((flow) => (
            <div key={flow.id} className="p-3 flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  {flow.id} · {flow.sourceIp}:{flow.destPort} ({flow.protocol})
                </span>
                <span className="text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
                  {flow.severity}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{flow.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Project 03 Interactive Workbench: Secure Bank Lockout & File I/O State Machine
 */
export function SecureBankVisual() {
  const [account, setAccount] = useState<BankAccountState>(INITIAL_BANK_STATE);
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('4821');
  const [statusMsg, setStatusMsg] = useState(
    'Enter PIN (demo PIN: 4821) or test invalid attempts to trigger 3x lockout.',
  );

  const handleVerifyPin = () => {
    const res = verifyPinAttempt(account, pinInput);
    setAccount(res.nextState);
    setAuthenticated(res.authenticated);
    setStatusMsg(res.message);
  };

  const handleTransfer = () => {
    if (!authenticated) {
      setStatusMsg('Authenticate with PIN first before initiating transfer.');
      return;
    }
    const res = executeTransfer(account, 1500);
    setAccount(res.nextState);
    setStatusMsg(res.message);
  };

  const handleReset = () => {
    setAccount(INITIAL_BANK_STATE);
    setAuthenticated(false);
    setPinInput('4821');
    setStatusMsg('Session reset. Account unlocked with initial persisted balance.');
  };

  return (
    <div
      data-project-visual="secure-bank"
      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] overflow-hidden flex flex-col"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/80">
        <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--accent-primary)]">
          State Console · {account.accountId}
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-4">
        <div className="rounded-lg grid grid-cols-2 border border-[var(--border-hairline)] divide-x divide-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="p-3">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-muted)] block">
              Balance
            </span>
            <span className="mt-1 font-mono-tech text-lg font-semibold text-[var(--text-primary)] block">
              ₹{account.balance.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="p-3">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-muted)] block">
              Lock State
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 font-mono-tech text-sm font-semibold text-[var(--text-primary)]">
              {account.locked ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                  <span>Locked (3/3)</span>
                </>
              ) : authenticated ? (
                <>
                  <Unlock className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Verified</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>{account.failedAttempts}/3 failed</span>
                </>
              )}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="demo-pin-input" className="sr-only">
            Demo PIN input
          </label>
          <input
            id="demo-pin-input"
            type="text"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            maxLength={6}
            className="w-24 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono-tech text-xs text-[var(--text-primary)]"
            placeholder="PIN"
          />
          <button
            type="button"
            onClick={handleVerifyPin}
            className="px-3.5 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] font-mono-tech text-[11px] font-semibold uppercase tracking-wider hover:bg-[var(--accent-highlight)] transition-colors whitespace-nowrap"
          >
            Verify PIN
          </button>
          <button
            type="button"
            onClick={() => setPinInput('0000')}
            className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-mono-tech text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
          >
            Try wrong PIN
          </button>
          <button
            type="button"
            onClick={handleTransfer}
            className="px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-primary)] whitespace-nowrap"
          >
            Transfer ₹1,500
          </button>
        </div>

        <p aria-live="polite" className="font-mono-tech text-xs text-[var(--text-secondary)]">
          &gt; {statusMsg}
        </p>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono-tech text-[11px] text-[var(--text-muted)] max-h-24 overflow-y-auto space-y-1">
          {account.ledger.map((entry, idx) => (
            <div key={`${entry}-${idx}`}>{entry}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
