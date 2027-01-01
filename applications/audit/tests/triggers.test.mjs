import assert from 'node:assert/strict';
import test from 'node:test';
import { excludedTables } from '../config.ts';
import { auditTriggerReport, ensureAuditTriggers } from '../modules/audit/server/db/triggers.ts';

test('only Audit is excluded by default and coverage describes the canonical trigger', async () => {
  assert.deepEqual(excludedTables, ['Audit']);
  const db = {
    async query(sql) {
      assert.match(sql, /t\.tgname = 'voyzu_audit_row'/);
      assert.doesNotMatch(sql, /pg_trigger other|AS conflict/);
      return { rows: [
        { name: 'Audit', present: true, active: true },
        { name: 'Sessions', present: false, active: false },
        { name: 'audit_event', present: false, active: false },
        { name: 'Widgets', present: true, active: true },
        { name: 'Old', present: true, active: false },
      ] };
    },
  };
  assert.deepEqual(await auditTriggerReport(db), [
    { table: 'Audit', status: 'Excluded' },
    { table: 'Sessions', status: 'Not present' },
    { table: 'audit_event', status: 'Not present' },
    { table: 'Widgets', status: 'Active' },
    { table: 'Old', status: 'Outdated' },
  ]);
});

test('reconciliation attaches missing triggers, repairs outdated ones and removes excluded ones', async () => {
  const tables = new Map([
    ['Audit', { present: true, active: true }],
    ['Sessions', { present: false, active: false }],
    ['Widgets', { present: true, active: true }],
    ['Old', { present: true, active: false }],
  ]);
  const changes = [];
  const db = {
    async transaction(fn) { return fn(this); },
    async query(sql) {
      if (sql.startsWith('SELECT pg_advisory')) return { rows: [] };
      if (sql.startsWith('SELECT c.relname')) return { rows: [...tables].map(([name, state]) => ({ name, ...state })) };
      const match = sql.match(/ON public\."([^"]+)"/);
      assert.ok(match, sql);
      const name = match[1];
      if (sql.startsWith('CREATE TRIGGER')) {
        tables.set(name, { present: true, active: true });
        changes.push(['create', name]);
      } else if (sql.startsWith('DROP TRIGGER')) {
        tables.set(name, { present: false, active: false });
        changes.push(['drop', name]);
      } else assert.fail(sql);
      return { rows: [] };
    },
  };
  assert.deepEqual(await ensureAuditTriggers(db), [
    { table: 'Audit', status: 'Excluded' },
    { table: 'Sessions', status: 'Active' },
    { table: 'Widgets', status: 'Active' },
    { table: 'Old', status: 'Active' },
  ]);
  assert.deepEqual(changes, [['drop', 'Audit'], ['create', 'Sessions'], ['drop', 'Old'], ['create', 'Old']]);
});
