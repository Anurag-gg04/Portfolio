import test from 'node:test';
import assert from 'node:assert/strict';
import { getStationById, stepStationId, WORLD_STATIONS } from './world3dLogic';

test('getStationById returns matching station or defaults to overview', () => {
  const cb = getStationById('cinebook');
  assert.equal(cb.title, 'CineBook AI');
  assert.equal(WORLD_STATIONS.length, 6);
  // @ts-expect-error verifying runtime fallback for unknown id
  assert.equal(getStationById('unknown').id, 'overview');
});

test('stepStationId cycles cleanly forward and backward across all stations', () => {
  assert.equal(stepStationId('overview', 1), 'core');
  assert.equal(stepStationId('toolkit', 1), 'overview');
  assert.equal(stepStationId('overview', -1), 'toolkit');
  assert.equal(stepStationId('netsentry', -1), 'cinebook');
});
