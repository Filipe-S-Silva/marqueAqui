// Retenção (LGPD, Arts. 15 e 16): os prazos daqui são os publicados na Política de Privacidade e em .lgpd/retention.md.
// Agendamentos: apagados RETENTION_MONTHS meses (padrão 3) após a data, em qualquer status: um CONFIRMED tão antigo
// é atendimento que ninguém marcou. Pausas passadas saem no mesmo prazo. Avaliações permanecem (guardam serviço e data). Idempotente, com advisory lock.
import { and, eq, isNotNull, isNull, lt, notInArray, or, sql } from 'drizzle-orm';
import {
  ANONYMIZED_REASONS, LOCK_NS, adminAudit, anonymizeUser, appointments, auditLogs, breaks, rateLimits, notifications, nowInBusinessTz, passwordResetTokens,
  platformFeedbacks, supportTickets, users,
} from '@marqueaqui/database';
import { deleteExpiredSessions } from '../repositories/auth.repository.ts';
import { writeAudit } from '../repositories/audit.repository.ts';
import type { AppContext } from '../types/app-context.ts';
import { monthsAgo, retentionCutoff } from '../utils/retention.ts';

/** Contas desativadas há mais disso são anonimizadas; notificações, feedbacks e chamados encerrados também saem. */
const STALE_MONTHS = 6;
/** Trilha de auditoria (sem dados pessoais além de ids) guardada 5 anos, como o registro de incidentes (Res. 15/2024). */
const AUDIT_MONTHS = 60;
/** Lote por execução: o cron é diário e o serverless tem tempo limitado. */
const ANONYMIZE_BATCH = 50;

export async function purgeOldAppointments(ctx: AppContext, now = new Date()): Promise<number> {
  const cutoff = retentionCutoff(nowInBusinessTz(now).date, ctx.env.RETENTION_MONTHS);
  return ctx.db.transaction(async (tx) => {
    const lock = await tx.execute(sql`SELECT pg_try_advisory_xact_lock(${LOCK_NS.retentionPurge}::int, 0) AS got`);
    if (!(lock as unknown as Array<{ got: boolean }>)[0]?.got) return 0;
    const gone = await tx
      .delete(appointments)
      .where(lt(appointments.date, cutoff))
      .returning({ id: appointments.id });
    await tx.delete(breaks).where(lt(breaks.date, cutoff)); // o motivo da pausa é texto livre do profissional
    if (gone.length) {
      await writeAudit(tx, { actorType: 'SYSTEM', action: 'appointments.retention_purge', entityType: 'appointment', metadata: { deleted: gone.length, before: cutoff } });
    }
    return gone.length;
  });
}

/**
 * Registros de acesso (IP, navegador) guardados só pelos 6 meses do Marco Civil (Art. 15), como diz a política:
 * apaga sessões vencidas há mais disso, tokens de redefinição vencidos e o IP das auditorias antigas.
 */
export async function purgeAccessLogs(ctx: AppContext, now = new Date()) {
  const cutoff = monthsAgo(now, 6);
  const sessions = await deleteExpiredSessions(ctx.db, cutoff);
  const tokens = await ctx.db.delete(passwordResetTokens).where(lt(passwordResetTokens.expiresAt, now)).returning({ id: passwordResetTokens.id });
  const ips = await ctx.db.update(auditLogs).set({ ip: null })
    .where(and(lt(auditLogs.createdAt, cutoff), isNotNull(auditLogs.ip))).returning({ id: auditLogs.id });
  // Contadores do limitador vencidos (chaves já são hash, mas não há motivo para guardar)
  const limits = await ctx.db.delete(rateLimits).where(lt(rateLimits.resetAt, now)).returning({ key: rateLimits.key });
  const result = { sessions, expiredResets: tokens.length, auditIps: ips.length, rateLimitKeys: limits.length }; // "token" no nome seria descartado pelo scrub
  await auditIfAny(ctx, 'retention.access_logs_purge', result);
  return result;
}

/** Cada execução da retenção que eliminou algo fica na trilha, só com contagens. */
async function auditIfAny(ctx: AppContext, action: string, counts: Record<string, number>) {
  if (Object.values(counts).some((n) => n > 0)) await writeAudit(ctx.db, { actorType: 'SYSTEM', action, metadata: counts });
}

/** Demais prazos da política: contas desativadas, notificações, feedbacks, chamados encerrados e auditoria antiga. */
export async function purgeStaleRecords(ctx: AppContext, now = new Date()) {
  const cutoff = monthsAgo(now, STALE_MONTHS);
  const stale = await ctx.db.select({ id: users.id }).from(users)
    .where(and(
      eq(users.active, false), lt(users.deactivatedAt, cutoff),
      or(isNull(users.deactivationReason), notInArray(users.deactivationReason, [...ANONYMIZED_REASONS])),
    ))
    .limit(ANONYMIZE_BATCH);
  for (const { id } of stale) {
    await ctx.db.transaction(async (tx) => {
      await anonymizeUser(tx, id, 'ANONYMIZED', now);
      await writeAudit(tx, { actorType: 'SYSTEM', action: 'privacy.retention_anonymize', entityType: 'user', entityId: id });
    });
  }
  const count = (rows: unknown[]) => rows.length;
  const result = {
    anonymizedAccounts: stale.length,
    notifications: count(await ctx.db.delete(notifications).where(lt(notifications.createdAt, cutoff)).returning({ id: notifications.id })),
    feedbacks: count(await ctx.db.delete(platformFeedbacks).where(lt(platformFeedbacks.createdAt, cutoff)).returning({ id: platformFeedbacks.id })),
    closedTickets: count(await ctx.db.delete(supportTickets)
      .where(and(eq(supportTickets.status, 'CLOSED'), lt(supportTickets.closedAt, cutoff))).returning({ id: supportTickets.id })),
    auditLogs: count(await ctx.db.delete(auditLogs).where(lt(auditLogs.createdAt, monthsAgo(now, AUDIT_MONTHS))).returning({ id: auditLogs.id })),
    // Trilha do ADM (ações da equipe, com IP) segue o mesmo prazo
    adminAudit: count(await ctx.db.delete(adminAudit).where(lt(adminAudit.createdAt, monthsAgo(now, AUDIT_MONTHS))).returning({ id: adminAudit.id })),
  };
  await auditIfAny(ctx, 'retention.stale_purge', result);
  return result;
}

export function startRetentionJob(ctx: AppContext): () => void {
  const run = () =>
    Promise.all([purgeOldAppointments(ctx), purgeAccessLogs(ctx), purgeStaleRecords(ctx)])
      .then(([n, logs, stale]) => ctx.log.info({ deleted: n, ...logs, ...stale }, 'Retenção aplicada'))
      .catch((e) => ctx.log.error({ err: e }, 'Falha na limpeza de retenção'));
  void run();
  const timer = setInterval(run, 24 * 60 * 60_000);
  timer.unref();
  return () => clearInterval(timer);
}
