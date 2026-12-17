import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterApplications, formatDate } from '../src/utils.js';

test('filters by status and searches company or role without case sensitivity', () => {
  const rows = [
    { company: 'Acme', role: 'Frontend Engineer', status: 'Applied' },
    { company: 'Bright Labs', role: 'Designer', status: 'Interview' },
  ];
  assert.deepEqual(filterApplications(rows, 'All', 'ENGINEER'), [rows[0]]);
  assert.deepEqual(filterApplications(rows, 'Interview', 'bright'), [rows[1]]);
  assert.deepEqual(filterApplications(rows, 'Offer', ''), []);
});

test('formats a date consistently across local time zones', () => {
  assert.equal(formatDate('2026-12-30'), 'Dec 30, 2026');
});
