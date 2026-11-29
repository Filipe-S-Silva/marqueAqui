import { scopedDb, withRlsScope, type RlsScope } from '@marqueaqui/database';
import Fastify, { type FastifyInstance } from 'fastify';
import type { Env } from './config/env.ts';
import { createMailer } from './plugins/mailer.ts';
import { registerErrorHandler } from './plugins/error-handler.ts';
import { registerSecurity } from './plugins/security.ts';
import { managerRoutes } from './routes/manager.routes.ts';
import { photoRoutes } from './routes/photo.routes.ts';
import { supportRoutes } from './routes/support.routes.ts';
import { authRoutes } from './routes/auth.routes.ts';
import { clientRoutes, notificationRoutes, publicRoutes, staffRoutes } from './routes/scheduling.routes.ts';
import { sweepInactiveUsers } from './jobs/inactivity.ts';
import { purgeAccessLogs, purgeOldAppointments, purgeStaleRecords } from './jobs/retention.ts';
import type { AppContext, Limiters } from './types/app-context.ts';
import { resolveClientIp } from './utils/client-ip.ts';
import { forbidden } from './utils/errors.ts';
import { createMemoryStore, type RateStore } from './utils/rate-limit.ts';

const MIN = 60_000;
const RLS_SHOP = /^\/(staff|manager)\//;
const RLS_USER = /^\/(notifications|feedback|tickets|profile)(\/|$)|^\/auth\/account\//;

/** `globalStore` à parte: o limite geral roda em toda requisição e pode ficar em memória quando `store` é o Postgres. */
export function createLimiters(store: RateStore = createMemoryStore(), globalStore: RateStore = store): Limiters {
  const createRateLimiter = (name: string, o: { windowMs: number; max: number }) => store.limiter(name, o);
  return {
    global: globalStore.limiter('global', { windowMs: MIN, max: 300 }),
    loginIp: createRateLimiter('loginIp', { windowMs: 15 * MIN, max: 30 }),
    loginPair: createRateLimiter('loginPair', { windowMs: 15 * MIN, max: 5 }),
    loginAccount: createRateLimiter('loginAccount', { windowMs: 15 * MIN, max: 20 }),
    register: createRateLimiter('register', { windowMs: 60 * MIN, max: 10 }),
    forgotIp: createRateLimiter('forgotIp', { windowMs: 15 * MIN, max: 10 }),
    forgotAccount: createRateLimiter('forgotAccount', { windowMs: 60 * MIN, max: 3 }),
    lookup: createRateLimiter('lookup', { windowMs: MIN, max: 20 }),
    submit: createRateLimiter('submit', { windowMs: 60 * MIN, max: 20 }),
  };
}

export type BuildContext = Omit<AppContext, 'log' | 'mailer'>;

export async function buildApp(base: BuildContext, opts: { logger?: boolean } = {}): Promise<FastifyInstance> {
  const env: Env = base.env;
  const app = Fastify({
    logger: opts.logger === false ? false : { level: env.LOG_LEVEL, redact: ['req.headers.authorization', 'req.headers.cookie', 'req.headers["x-nf-sign"]'] },
    trustProxy: env.TRUST_PROXY,
    bodyLimit: 100 * 1024,
    disableRequestLogging: false,
  });

  const db = scopedDb(base.db);
  app.decorate('ctx', { ...base, db, log: app.log, mailer: createMailer(env, app.log) } as AppContext);
  app.decorateRequest('auth', undefined);
  app.decorateRequest('clientIp', null);
  // Antes de qualquer limite: o IP real do visitante (ver utils/client-ip.ts)
  app.addHook('onRequest', async (req) => { req.clientIp = resolveClientIp(req, env.NETLIFY_PROXY_SECRET); });

  // RLS (migração 0005): rotas da equipe rodam no escopo da empresa ativa; rotas de dados pessoais, no do usuário.
  // As demais (públicas, login, agendamento do cliente, jobs) não têm escopo. Ver packages/database/src/rls.ts.
  app.addHook('onRoute', (route) => {
    const kind = RLS_SHOP.test(route.url) ? 'shop' : RLS_USER.test(route.url) ? 'user' : null;
    if (!kind) return;
    const handler = route.handler;
    route.handler = function (req, reply) {
      const a = req.auth;
      const scope: RlsScope | null = !a ? null : kind === 'user' ? { kind, userId: a.userId } : a.shopId ? { kind, userId: a.userId, shopId: a.shopId } : null;
      if (!scope) throw forbidden(); // falha fechada: o preHandler já deveria ter barrado
      return withRlsScope(db, scope, async () => handler.call(this, req, reply));
    };
  });

  registerErrorHandler(app);
  await registerSecurity(app);

  app.get('/health', async () => ({ status: 'ok' }));
  // Substitui os setInterval do server.ts no serverless: o Vercel Cron chama uma vez por dia.
  app.get('/internal/maintenance', async (req, reply) => {
    if (!env.CRON_SECRET || req.headers.authorization !== `Bearer ${env.CRON_SECRET}`) return reply.code(404).send();
    return { deactivated: await sweepInactiveUsers(app.ctx), purged: await purgeOldAppointments(app.ctx), accessLogs: await purgeAccessLogs(app.ctx), stale: await purgeStaleRecords(app.ctx) };
  });
  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(publicRoutes);
  await app.register(clientRoutes);
  await app.register(staffRoutes);
  await app.register(notificationRoutes);
  await app.register(managerRoutes);
  await app.register(supportRoutes);
  await app.register(photoRoutes);
  return app;
}
