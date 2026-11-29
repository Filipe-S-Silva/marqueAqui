import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { describe, it } from 'node:test';
import { resolveClientIp, verifyNetlifySign } from '../src/utils/client-ip.ts';

const SECRET = 's'.repeat(40);
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
function sign(payload: object, secret = SECRET, alg = 'HS256') {
  const head = `${b64({ alg, typ: 'JWT' })}.${b64(payload)}`;
  return `${head}.${createHmac('sha256', secret).update(head).digest('base64url')}`;
}
const NOW = 1_800_000_000;
const valid = sign({ iss: 'netlify', exp: NOW + 60, site_url: 'https://x.netlify.app' });

describe('verifyNetlifySign', () => {
  it('aceita assinatura válida', () => assert.equal(verifyNetlifySign(valid, SECRET, NOW), true));
  it('recusa outro segredo, expirada, outro emissor, outro alg e lixo', () => {
    assert.equal(verifyNetlifySign(sign({ iss: 'netlify', exp: NOW + 60 }, 'x'.repeat(40)), SECRET, NOW), false);
    assert.equal(verifyNetlifySign(sign({ iss: 'netlify', exp: NOW - 1 }), SECRET, NOW), false);
    assert.equal(verifyNetlifySign(sign({ iss: 'outro', exp: NOW + 60 }), SECRET, NOW), false);
    assert.equal(verifyNetlifySign(sign({ iss: 'netlify', exp: NOW + 60 }, SECRET, 'none'), SECRET, NOW), false);
    assert.equal(verifyNetlifySign('a.b.c', SECRET, NOW), false);
    assert.equal(verifyNetlifySign(undefined, SECRET, NOW), false);
  });
});

describe('resolveClientIp', () => {
  const req = (headers: Record<string, string>) => ({ ip: '10.0.0.1', headers });
  it('sem segredo configurado ou sem assinatura: req.ip, ignorando cabeçalhos forjados', () => {
    assert.equal(resolveClientIp(req({ 'x-nf-client-connection-ip': '1.2.3.4' }), undefined), '10.0.0.1');
    assert.equal(resolveClientIp(req({ 'x-nf-client-connection-ip': '1.2.3.4', 'x-nf-sign': 'forjado' }), SECRET), '10.0.0.1');
  });
  it('pelo proxy com assinatura válida: IP do visitante; sem ele, desconhecido (null)', () => {
    const live = sign({ iss: 'netlify', exp: Math.floor(Date.now() / 1000) + 60 });
    assert.equal(resolveClientIp(req({ 'x-nf-sign': live, 'x-nf-client-connection-ip': '200.1.2.3' }), SECRET), '200.1.2.3');
    assert.equal(resolveClientIp(req({ 'x-nf-sign': live }), SECRET), null);
    assert.equal(resolveClientIp(req({ 'x-nf-sign': live, 'x-nf-client-connection-ip': 'não-é-ip' }), SECRET), null);
  });
});
