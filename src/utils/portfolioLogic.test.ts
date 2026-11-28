import test from 'node:test';
import assert from 'node:assert/strict';
import { FAQ_ITEMS, PROJECTS } from '../data/portfolioData';
import {
  attemptSeatHold,
  confirmSeatBooking,
  createSeatGrid,
  executeTransfer,
  filterFaqsByCategory,
  filterFlowsByRule,
  filterProjectsByTrack,
  INITIAL_BANK_STATE,
  resolveMotionMode,
  SAMPLE_FLOW_RECORDS,
  simulateConcurrentContention,
  verifyPinAttempt,
} from './portfolioLogic';

test('filterProjectsByTrack filters accurately without mutating source list', () => {
  assert.equal(filterProjectsByTrack(PROJECTS, 'all').length, 3);
  const security = filterProjectsByTrack(PROJECTS, 'security');
  assert.equal(security.length, 1);
  assert.equal(security[0].id, 'netsentry');
});

test('filterFaqsByCategory returns matching FAQ subsets cleanly', () => {
  assert.equal(filterFaqsByCategory(FAQ_ITEMS, 'all').length, FAQ_ITEMS.length);
  const projectFaqs = filterFaqsByCategory(FAQ_ITEMS, 'projects');
  assert.ok(projectFaqs.length >= 2);
  assert.equal(projectFaqs.every((f) => f.category === 'projects'), true);
});

test('CineBook concurrent contention allows one lock and blocks competing request', () => {
  const grid = createSeatGrid();
  const res = simulateConcurrentContention(grid, 'A1');
  assert.equal(res.winner, 'Request A');
  assert.equal(res.blockedRequest, 'Request B');
  const seatA1 = res.seats.find((s) => s.id === 'A1');
  assert.equal(seatA1?.status, 'held');
  assert.equal(seatA1?.holder, 'Request A');

  // Confirming transitions held -> booked
  const confirmed = confirmSeatBooking(res.seats, 'A1');
  assert.equal(confirmed.find((s) => s.id === 'A1')?.status, 'booked');

  // Re-acquiring booked seat fails cleanly
  const secondHold = attemptSeatHold(confirmed, 'A1', 'Request C');
  assert.equal(secondHold.acquired, false);
});

test('NetSentry flow rule filtering returns matching security detections', () => {
  assert.equal(filterFlowsByRule(SAMPLE_FLOW_RECORDS, 'all').length, 5);
  const portScans = filterFlowsByRule(SAMPLE_FLOW_RECORDS, 'port-scan');
  assert.equal(portScans.length, 1);
  assert.equal(portScans[0].id, 'FL-104');
});

test('Secure Bank PIN lockout triggers on 3rd failure and blocks transfers', () => {
  let state = INITIAL_BANK_STATE;
  const f1 = verifyPinAttempt(state, '0000');
  assert.equal(f1.authenticated, false);
  assert.equal(f1.nextState.failedAttempts, 1);
  assert.equal(f1.nextState.locked, false);

  const f2 = verifyPinAttempt(f1.nextState, '1111');
  assert.equal(f2.nextState.failedAttempts, 2);
  assert.equal(f2.nextState.locked, false);

  const f3 = verifyPinAttempt(f2.nextState, '2222');
  assert.equal(f3.nextState.failedAttempts, 3);
  assert.equal(f3.nextState.locked, true);

  const blockedTransfer = executeTransfer(f3.nextState, 500);
  assert.equal(blockedTransfer.ok, false);

  // Valid PIN on fresh state allows transfer
  const valid = verifyPinAttempt(INITIAL_BANK_STATE, '4821');
  assert.equal(valid.authenticated, true);
  const okTransfer = executeTransfer(valid.nextState, 1500);
  assert.equal(okTransfer.ok, true);
  assert.equal(okTransfer.nextState.balance, 13000);
});

test('resolveMotionMode respects reduced motion and autostart flags', () => {
  assert.deepEqual(resolveMotionMode(true, false), {
    enableComplexMotion: false,
    skipPreloader: true,
  });
  assert.deepEqual(resolveMotionMode(false, true), {
    enableComplexMotion: true,
    skipPreloader: true,
  });
  assert.deepEqual(resolveMotionMode(false, false), {
    enableComplexMotion: true,
    skipPreloader: false,
  });
});
