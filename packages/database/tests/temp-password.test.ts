import assert from 'node:assert/strict';
import { test } from 'node:test';
import { generateTemporaryPassword } from '../src/password.ts';

test('senha provisória: formato XXXX-XXXX-XXXX, com letra e número, sem caracteres ambíguos', () => {
  for (let i = 0; i < 200; i++) {
    const p = generateTemporaryPassword();
    assert.match(p, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    assert.match(p, /[A-Z]/);
    assert.match(p, /\d/);
  }
});
test('senha provisória: única a cada chamada', () => {
  const seen = new Set(Array.from({ length: 1000 }, generateTemporaryPassword));
  assert.equal(seen.size, 1000);
});
