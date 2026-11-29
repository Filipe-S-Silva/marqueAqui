// RLS (migração 0005). EXIGE um PostgreSQL de teste migrado e o papel marqueaqui_app com LOGIN:
//   TEST_DATABASE_URL=postgres://marqueaqui_app:...@host/db        (a API roda com o papel restrito)
//   TEST_DATABASE_OWNER_URL=postgres://dono:...@host/db            (só para criar os dados de teste)
// Sem as duas variáveis os testes são ignorados (skip).
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import {
  appointments, barberServices, barbers, createDatabase, hashPassword, notifications, nowInBusinessTz, scopedDb, services,
  shopManagers, shops, users, withRlsScope, workingHours, type Database,
} from '@marqueaqui/database';
import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { buildApp, createLimiters } from '../src/app.ts';

// O Drizzle embrulha o erro do Postgres em `cause`
const rlsDenied = (e: unknown) => /row-level security/.test(String((e as { cause?: Error }).cause?.message ?? (e as Error).message));
import { loadEnv } from '../src/config/env.ts';

const APP_URL = process.env.TEST_DATABASE_URL;
const OWNER_URL = process.env.TEST_DATABASE_OWNER_URL;
const suite = APP_URL && OWNER_URL ? describe : describe.skip;
const PASSWORD = 'SenhaForte#2026';
const run = Date.now().toString(36);
const CRON = 'cron-de-teste-com-tamanho';

// Amanhã no fuso do negócio (agendamentos e pausas precisam ser futuros)
const tomorrow = (() => { const d = new Date(`${nowInBusinessTz().date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); })();

interface Shop { shopId: number; managerId: number; barberId: number; serviceId: number; clientId: number; apptId: number; email: string }

async function createShop(db: Database, tag: string, hash: string): Promise<Shop> {
  const [shop] = await db.insert(shops).values({ name: `RLS ${tag} ${run}` }).returning();
  const email = `gestor.${tag}.${run}@teste.local`;
  const [mgr] = await db.insert(users).values({ name: `Gestor ${tag}`, email, passwordHash: hash, role: 'MANAGER' }).returning();
  const [client] = await db.insert(users).values({ name: `Cliente ${tag}`, email: `cliente.${tag}.${run}@teste.local`, passwordHash: hash, role: 'CLIENT' }).returning();
  await db.insert(shopManagers).values({ shopId: shop!.id, userId: mgr!.id });
  const [barber] = await db.insert(barbers).values({ shopId: shop!.id, userId: mgr!.id }).returning();
  const [svc] = await db.insert(services).values({ shopId: shop!.id, name: 'Corte', durationMinutes: 30, priceCents: 5000 }).returning();
  await db.insert(barberServices).values({ barberId: barber!.id, serviceId: svc!.id });
  await db.insert(workingHours).values([0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ barberId: barber!.id, weekday, startTime: '08:00', endTime: '20:00' })));
  const [appt] = await db.insert(appointments).values({
    shopId: shop!.id, barberId: barber!.id, serviceId: svc!.id, clientId: client!.id, clientName: `Cliente ${tag}`, clientPhone: '71 99999-0000',
    date: tomorrow, startTime: '09:00', endTime: '09:30', durationMinutes: 30, priceCents: 5000,
  }).returning();
  return { shopId: shop!.id, managerId: mgr!.id, barberId: barber!.id, serviceId: svc!.id, clientId: client!.id, apptId: appt!.id, email };
}

suite('RLS: isolamento por empresa e por usuário (integração)', () => {
  let app: FastifyInstance;
  let closeApp: () => Promise<void>;
  let closeOwner: () => Promise<void>;
  let appDb: Database;
  let A: Shop;
  let B: Shop;
  let token = '';

  before(async () => {
    const owner = createDatabase(OWNER_URL!, { max: 2 });
    closeOwner = owner.close;
    const hash = await hashPassword(PASSWORD);
    A = await createShop(owner.db, 'a', hash);
    B = await createShop(owner.db, 'b', hash);

    const env = loadEnv({ NODE_ENV: 'test', DATABASE_URL: APP_URL!, JWT_SECRET: 'segredo-de-teste-com-mais-de-trinta-e-dois-caracteres', CORS_ORIGIN: 'http://localhost:5173', LOG_LEVEL: 'silent', CRON_SECRET: CRON } as NodeJS.ProcessEnv);
    const handle = createDatabase(APP_URL!, { max: 1 }); // 1 conexão, como na Vercel: trava se algo sair da transação
    closeApp = handle.close;
    appDb = scopedDb(handle.db);
    app = await buildApp({ db: handle.db, env, limiters: createLimiters() }, { logger: false });
    await app.ready();
    const login = await app.inject({ method: 'POST', url: '/auth/login', payload: { email: A.email, password: PASSWORD, portal: 'partner' } });
    assert.equal(login.statusCode, 200, login.body);
    token = login.json().data.accessToken;
  });
  after(async () => { await app?.close(); await closeApp?.(); await closeOwner?.(); });

  const auth = () => ({ authorization: `Bearer ${token}` });
  const get = (url: string) => app.inject({ method: 'GET', url, headers: auth() });
  const send = (method: 'POST' | 'PATCH', url: string, payload: object) => app.inject({ method, url, headers: auth(), payload });

  it('rotas do gestor funcionam com o papel restrito', async () => {
    for (const url of [`/manager/agenda?date=${tomorrow}`, '/manager/team', '/manager/services', '/manager/reports/summary', '/manager/reports/export?format=csv', '/manager/dashboard', '/manager/reviews']) {
      const r = await get(url);
      assert.equal(r.statusCode, 200, `${url}: ${r.body}`);
    }
    const agenda = (await get(`/manager/agenda?date=${tomorrow}`)).json().data;
    assert.deepEqual(agenda.barbers.map((b: { barberId: number }) => b.barberId), [A.barberId]);

    const book = await send('POST', '/staff/appointments', { serviceId: A.serviceId, barberId: A.barberId, date: tomorrow, startTime: '11:00', client: { type: 'WALK_IN', name: 'Balcão RLS', phone: '71 98888-0000' } });
    assert.equal(book.statusCode, 201, book.body);
    const brk = await send('POST', '/staff/breaks', { barberId: A.barberId, date: tomorrow, startTime: '15:00', endTime: '15:30', reason: 'Compromisso' });
    assert.ok([200, 201].includes(brk.statusCode), brk.body);
    assert.equal((await send('PATCH', `/manager/services/${A.serviceId}`, { priceCents: 5500 })).statusCode, 200);
    const pro = await send('POST', '/manager/team', { name: 'Profissional RLS', email: `pro.${run}@teste.local`, serviceIds: [A.serviceId] });
    assert.equal(pro.statusCode, 201, pro.body);
    assert.match(pro.json().data.temporaryPassword, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });

  it('o código já barra a outra empresa (404)', async () => {
    assert.equal((await send('POST', `/staff/appointments/${B.apptId}/cancel`, {})).statusCode, 404);
    assert.equal((await send('PATCH', `/manager/services/${B.serviceId}`, { priceCents: 1 })).statusCode, 404);
  });

  it('banco: no escopo da empresa A, as linhas da B não existem nem podem ser gravadas', async () => {
    await withRlsScope(appDb, { kind: 'shop', shopId: A.shopId, userId: A.managerId }, async () => {
      const rows = await appDb.select({ shopId: appointments.shopId }).from(appointments);
      assert.ok(rows.length > 0 && rows.every((r) => r.shopId === A.shopId));
      const changed = await appDb.update(appointments).set({ notes: 'invasão' }).where(eq(appointments.id, B.apptId)).returning({ id: appointments.id });
      assert.equal(changed.length, 0);
      await assert.rejects(appDb.transaction((tx) => tx.insert(services).values({ shopId: B.shopId, name: 'Invasão', durationMinutes: 30, priceCents: 1 })), rlsDenied);
    });
  });

  it('banco: no escopo do usuário, só os dados do próprio titular', async () => {
    await withRlsScope(appDb, { kind: 'user', userId: A.clientId }, async () => {
      const rows = await appDb.select({ clientId: appointments.clientId }).from(appointments);
      assert.ok(rows.length > 0 && rows.every((r) => r.clientId === A.clientId));
      await assert.rejects(appDb.transaction((tx) => tx.insert(notifications).values({ userId: B.clientId, type: 'INFO', title: 'x', message: 'x' })), rlsDenied);
    });
  });

  it('manutenção diária (retenção, anonimização, inatividade) roda com o papel restrito', async () => {
    const r = await app.inject({ method: 'GET', url: '/internal/maintenance', headers: { authorization: `Bearer ${CRON}` } });
    assert.equal(r.statusCode, 200, r.body);
  });

  it('banco: sem escopo (jobs, rotas públicas) enxerga as duas empresas', async () => {
    const ids = (await appDb.select({ id: shops.id }).from(shops)).map((s) => s.id);
    assert.ok(ids.includes(A.shopId) && ids.includes(B.shopId));
  });
});
