// Anonimização de conta (LGPD, Art. 5º, XI; Art. 16; Art. 18, VI). Usada pela exclusão feita pelo titular (APP),
// pelo suporte (ADM) e pela retenção de contas desativadas. A linha de `users` fica, sem dados pessoais, porque
// agendamentos e avaliações apontam para ela (FK restrict). Sessões ficam revogadas até a limpeza dos 6 meses
// (registros de acesso, Marco Civil Art. 15).
import { and, eq, isNull } from 'drizzle-orm';
import type { DbOrTx } from './client.ts';
import {
  appointments, barbers, notifications, passwordResetTokens, platformFeedbacks, sessions, shopManagers, shopReviews,
  supportTickets, userPhotos, users,
} from './schema.ts';

export const ANONYMIZED_REASONS = ['SELF_DELETED', 'ANONYMIZED'] as const;
export type AnonymizedReason = (typeof ANONYMIZED_REASONS)[number];

/** Conta já anonimizada: não pode ser reativada nem anonimizada de novo. */
export const isAnonymized = (u: { deactivationReason: string | null }) =>
  (ANONYMIZED_REASONS as readonly string[]).includes(u.deactivationReason ?? '');

/** Hash que nunca confere (verifyPassword devolve inválido para formato desconhecido): a conta não entra mais. */
const NO_LOGIN_HASH = '!anonimizado';

export async function anonymizeUser(tx: DbOrTx, userId: number, reason: AnonymizedReason, now = new Date()): Promise<void> {
  await tx.update(appointments).set({ clientName: 'Cliente removido', clientPhone: null, notes: null }).where(eq(appointments.clientId, userId));
  await tx.update(shopReviews).set({ comment: null }).where(eq(shopReviews.clientId, userId));
  await tx.delete(platformFeedbacks).where(eq(platformFeedbacks.userId, userId));
  await tx.delete(supportTickets).where(eq(supportTickets.userId, userId)); // mensagens vão junto (cascade)
  await tx.delete(notifications).where(eq(notifications.userId, userId));
  await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
  await tx.delete(userPhotos).where(eq(userPhotos.userId, userId));
  await tx.update(sessions).set({ revokedAt: now }).where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
  await tx.update(barbers).set({ active: false, deactivatedAt: now }).where(and(eq(barbers.userId, userId), eq(barbers.active, true)));
  await tx.update(shopManagers).set({ active: false }).where(eq(shopManagers.userId, userId));
  await tx.update(users).set({
    name: 'Usuário removido', email: `removido-${userId}@removido.invalid`, phone: null, photoUrl: null, description: null,
    passwordHash: NO_LOGIN_HASH, active: false, deactivatedAt: now, deactivationReason: reason,
    failedLoginAttempts: 0, lockedUntil: null, mustChangePassword: false,
  }).where(eq(users.id, userId));
}
