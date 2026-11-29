// Contexto do RLS (migração 0005_rls.sql). Cada requisição com escopo roda numa transação que grava app.scope,
// app.user_id e app.shop_id com set_config LOCAL (some no fim da transação, seguro com pool de conexões).
// O `db` devolvido por scopedDb usa essa transação automaticamente (AsyncLocalStorage), então os serviços não mudam.
import { AsyncLocalStorage } from 'node:async_hooks';
import { sql } from 'drizzle-orm';
import type { Database, Tx } from './client.ts';

export type RlsScope = { kind: 'shop'; userId: number; shopId: number } | { kind: 'user'; userId: number };

const current = new AsyncLocalStorage<Tx>();

/** Mesmo objeto `db`, mas dentro de withRlsScope as consultas vão para a transação com o contexto. */
export function scopedDb(base: Database): Database {
  return new Proxy(base, {
    get(target, prop) {
      const src = (current.getStore() ?? target) as unknown as Record<PropertyKey, unknown>;
      const value = src[prop];
      return typeof value === 'function' ? (value as (...a: unknown[]) => unknown).bind(src) : value;
    },
  });
}

/**
 * Roda `fn` com o escopo do RLS. Erros da aplicação (4xx) NÃO desfazem o que já foi gravado, como antes sem
 * transação (ex.: contador de senha errada, auditoria); só o Postgres desfaz se a própria transação falhar.
 */
export async function withRlsScope<T>(base: Database, scope: RlsScope, fn: () => Promise<T>): Promise<T> {
  if (current.getStore()) return fn();
  const out = await base.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.scope', ${scope.kind}, true), set_config('app.user_id', ${String(scope.userId)}, true),
      set_config('app.shop_id', ${scope.kind === 'shop' ? String(scope.shopId) : ''}, true)`);
    try {
      return { ok: true as const, value: await current.run(tx, fn) };
    } catch (error) {
      return { ok: false as const, error };
    }
  });
  if (!out.ok) throw out.error;
  return out.value;
}
