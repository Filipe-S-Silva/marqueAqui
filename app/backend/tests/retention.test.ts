// node --test tests/retention.test.ts
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { monthsAgo, retentionCutoff } from '../src/utils/retention.ts';

describe('retentionCutoff', () => {
  it('subtrai meses mantendo o dia', () => assert.equal(retentionCutoff('2026-11-12', 3), '2026-08-12'));
  it('atravessa o ano', () => assert.equal(retentionCutoff('2026-02-10', 3), '2025-11-10'));
  it('ajusta para o último dia do mês menor', () => {
    assert.equal(retentionCutoff('2026-05-31', 3), '2026-02-28');
    assert.equal(retentionCutoff('2028-05-31', 3), '2028-02-29');
  });
});

describe('monthsAgo', () => {
  it('volta 6 meses', () => assert.equal(monthsAgo(new Date('2026-11-29T12:00:00Z'), 6).toISOString(), '2026-05-29T12:00:00.000Z'));
  it('atravessa o ano', () => assert.equal(monthsAgo(new Date('2026-03-15T00:00:00Z'), 6).toISOString(), '2025-09-15T00:00:00.000Z'));
});
