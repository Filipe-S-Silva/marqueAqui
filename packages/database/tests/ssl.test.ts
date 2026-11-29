import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sslFor } from '../src/client.ts';

test('sslmode=require passa a conferir o certificado', () => {
  assert.equal(sslFor('postgres://u:p@ep-x.us-east-2.aws.neon.tech/db?sslmode=require&channel_binding=require'), 'verify-full');
  assert.equal(sslFor('postgres://u:p@h/db?channel_binding=require&sslmode=require'), 'verify-full');
});
test('sem sslmode (banco local) ou com outro modo explícito: nada muda', () => {
  assert.equal(sslFor('postgres://u:p@localhost:5432/db'), undefined);
  assert.equal(sslFor('postgres://u:p@h/db?sslmode=verify-full'), undefined);
  assert.equal(sslFor('postgres://u:p@h/db?sslmode=required'), undefined);
});
