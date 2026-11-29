// O limitador vive em @marqueaqui/rate-limit (memória por padrão; Redis com REDIS_URL).
// Aqui fica a terceira opção, no próprio Postgres, para a Vercel sem Redis.
import { createHash } from 'node:crypto';
import type { Database } from '@marqueaqui/database';
import type { RateLimiter, RateLimiterOptions, RateLog, RateResult, RateStore } from '@marqueaqui/rate-limit';
import { sql } from 'drizzle-orm';

export * from '@marqueaqui/rate-limit';

const OPEN: RateResult = { limited: false, retryAfterSeconds: 0 };

/**
 * Janela fixa por chave na tabela `rate_limits`, com UPSERT atômico (requisições simultâneas não furam o limite).
 * Mesma regra da memória: bloqueia quando o contador atinge `max`. Chave guardada como SHA-256 (sem IP em claro).
 * FAIL-OPEN, como o Redis: se a consulta falhar, a requisição segue e o erro vai para o log.
 * shortcut: janela fixa, não deslizante (pode aceitar até 2×max na virada da janela); trocar pelo Redis se isso importar.
 */
export function createPgRateStore(db: Database, log?: RateLog): RateStore {
  const limiter = (name: string, o: RateLimiterOptions): RateLimiter => {
    const k = (key: string) => createHash('sha256').update(`${name}:${key}`).digest('hex');
    const result = (rows: unknown): RateResult => {
      const r = (rows as Array<{ hits: number; ms: number }>)[0];
      if (!r || r.hits < o.max) return OPEN;
      return { limited: true, retryAfterSeconds: Math.max(1, Math.ceil(r.ms / 1000)) };
    };
    const guard = async <T>(fallback: T, run: () => Promise<T>): Promise<T> => {
      try { return await run(); } catch (e) {
        log?.warn({ err: e instanceof Error ? e.message : String(e), limiter: name }, 'Falha no limitador no Postgres: limite suspenso nesta requisição.');
        return fallback;
      }
    };
    const secs = o.windowMs / 1000;
    return {
      hit: (key) => guard(OPEN, async () => result(await db.execute(sql`
        INSERT INTO rate_limits (key, hits, reset_at) VALUES (${k(key)}, 1, now() + make_interval(secs => ${secs}))
        ON CONFLICT (key) DO UPDATE SET
          hits = CASE WHEN rate_limits.reset_at <= now() THEN 1 ELSE rate_limits.hits + 1 END,
          reset_at = CASE WHEN rate_limits.reset_at <= now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
        RETURNING hits, (extract(epoch from reset_at - now()) * 1000)::int AS ms`))),
      peek: (key) => guard(OPEN, async () => result(await db.execute(sql`
        SELECT hits, (extract(epoch from reset_at - now()) * 1000)::int AS ms FROM rate_limits WHERE key = ${k(key)} AND reset_at > now()`))),
      reset: (key) => guard(undefined, async () => { await db.execute(sql`DELETE FROM rate_limits WHERE key = ${k(key)}`); }),
      clear() { /* só faz sentido em memória */ },
    };
  };
  return { kind: 'postgres', limiter, close: async () => {} };
}
