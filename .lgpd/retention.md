# Retenção e eliminação — MarqueAqui (L6)

Data: 2026-11-29 · Execução: `GET /internal/maintenance` (Vercel Cron, diário, exige `CRON_SECRET`) ou `startRetentionJob` no servidor. Código: [`app/backend/src/jobs/retention.ts`](../app/backend/src/jobs/retention.ts), [`packages/database/src/privacy.ts`](../packages/database/src/privacy.ts).

| Dado | Prazo | Início da contagem | Ação | Base |
|---|---|---|---|---|
| Agendamentos (qualquer status) | 3 meses (`RETENTION_MONTHS`) | data do agendamento | apaga | Art. 15, I e 16 |
| Pausas da agenda | 3 meses | data da pausa | apaga | Art. 15, I |
| Sessões (IP, navegador) | 6 meses | expiração | apaga | Marco Civil, Art. 15 |
| IP na auditoria (`audit_logs`) | 6 meses | criação | anula o IP | Marco Civil, Art. 15 |
| Tokens de redefinição de senha | vencimento (1 h) | criação | apaga | Art. 15, I |
| Notificações | 6 meses | criação | apaga | Art. 15, I |
| Feedbacks | 6 meses | criação | apaga | Art. 15, I |
| Chamados encerrados (e mensagens) | 6 meses | encerramento | apaga | Art. 15, I |
| Conta sem login | 45 dias (`INACTIVITY_DAYS`) | último login | desativa (`jobs/inactivity.ts`) | Art. 6º, III |
| Conta desativada | 6 meses | desativação | anonimiza (lote de 50/dia) | Art. 16 |
| Conta excluída pelo titular ou pelo ADM | imediato | pedido | anonimiza | Art. 18, VI |
| Avaliações | enquanto a conta existir | — | comentário apagado na anonimização | Art. 15, III |
| Trilha de auditoria (`audit_logs`, `admin_audit`) | 5 anos | criação | apaga | Art. 37; Res. 15/2024, Art. 10 |
| Registro de incidentes (`incidents/log.md`) | 5 anos | registro | manual | Res. 15/2024, Art. 10 |
| Logs da Vercel/Netlify | retenção da plataforma | — | fora do repositório | validação externa |
| Backups e histórico de WAL do banco (Neon) | janela de restauração do plano (PITR) | — | expiram sozinhos; dado apagado continua aí até a janela acabar | validação externa |

## Anonimização (`anonymizeUser`)
Nome → "Usuário removido"; e-mail → `removido-{id}@removido.invalid` (libera o e-mail); telefone, foto, descrição apagados; senha substituída por valor que nunca confere; nome/telefone/observações nos agendamentos da conta apagados; comentários de avaliação apagados; feedbacks, chamados, notificações e tokens apagados; sessões revogadas; vínculos de profissional e gestor desativados. A linha de `users` fica porque agendamentos e avaliações apontam para ela.

## Pendências
- Confirmar `CRON_SECRET` na Vercel (sem ele nada disto roda em produção).
- Backups: documentar o prazo de PITR do plano do Neon; dado apagado continua no backup até ele expirar.
