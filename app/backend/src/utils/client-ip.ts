// IP do visitante atrás do proxy /api da Netlify. A Vercel sobrescreve o X-Forwarded-For com o IP de quem conectou
// nela (a Netlify), então todos os usuários pareceriam ter o mesmo IP: limites por IP bloqueariam todo mundo junto e os
// registros de acesso (Marco Civil, Art. 15) guardariam o IP errado.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';
import { isIP } from 'node:net';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Confere o `x-nf-sign` (JWS HS256) que a Netlify envia nos proxies com `signed = "…"`: prova que a requisição passou
 * pelo proxy, e não veio direto da internet com cabeçalhos forjados.
 */
export function verifyNetlifySign(token: string | undefined, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  const parts = token?.split('.');
  if (!parts || parts.length !== 3) return false;
  const [h, p, s] = parts as [string, string, string];
  try {
    const header = JSON.parse(Buffer.from(h, 'base64url').toString()) as { alg?: unknown };
    const payload = JSON.parse(Buffer.from(p, 'base64url').toString()) as { iss?: unknown; exp?: unknown };
    if (header.alg !== 'HS256') return false;
    const expected = createHmac('sha256', secret).update(`${h}.${p}`).digest();
    const given = Buffer.from(s, 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
    return payload.iss === 'netlify' && typeof payload.exp === 'number' && payload.exp > nowSeconds;
  } catch {
    return false;
  }
}

/**
 * - Chamada direta à Vercel: `req.ip` (com TRUST_PROXY=true, o X-Forwarded-For que a própria Vercel define).
 * - Pelo proxy da Netlify com assinatura válida: o IP de `x-nf-client-connection-ip`; se ele não vier, `null`
 *   (desconhecido): os limites por IP são pulados nessa requisição em vez de juntar todos os usuários num IP só.
 * Sem assinatura válida, os cabeçalhos da Netlify são ignorados (podem ser forjados).
 */
export function resolveClientIp(req: { ip: string; headers: IncomingHttpHeaders }, netlifySecret: string | undefined): string | null {
  if (!netlifySecret || !verifyNetlifySign(one(req.headers['x-nf-sign']), netlifySecret)) return req.ip;
  const forwarded = one(req.headers['x-nf-client-connection-ip'])?.split(',')[0]?.trim();
  return forwarded && isIP(forwarded) ? forwarded : null;
}
