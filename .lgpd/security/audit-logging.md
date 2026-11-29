# Trilha de auditoria (L8b) — Art. 6º, X e Art. 46

Data: 2026-11-29 · A LGPD não exige hash chain; exige poder demonstrar as medidas adotadas (Art. 6º, X).

## O que existe
| Trilha | Tabela | Escrita | Sem PII |
|---|---|---|---|
| APP | `audit_logs` (ator, ação, entidade, metadata, IP) | `app/backend/src/repositories/audit.repository.ts` | ✅ `scrub` remove chaves de senha, token, segredo, hash, cookie; metadata só com ids, contagens e nomes de campos |
| ADM | `admin_audit` (admin, tipo, ação, alvo, metadata, IP) | `adm/backend/src/repositories/audit.repository.ts` | ✅ idem; e-mail de admin nunca é gravado |

IP: `req.ip` com `trustProxy` configurado (um IP só, sem a cadeia do `x-forwarded-for`).

## Eventos cobertos
- **Autenticação:** cadastro, aceite de termos, troca e redefinição de senha, reuso de refresh token; no ADM: login, falha de 2FA, uso de código de recuperação, 2FA ligado/desligado, logout, encerramento de sessões.
- **Privilégios e contas:** criação/edição/vínculo/desativação de usuários, empresas, gestores e admins.
- **Acesso a dados de terceiros:** busca de cliente pela equipe (`client.lookup`), exportações do gestor e do ADM (`appointments.export`, `appointments.export_affected`, `user.export`), busca de cliente de balcão (`user.walkin_lookup`).
- **Direitos do titular:** `privacy.export`, `privacy.self_delete`, `user.anonymize`, `user.walkin_anonymize`.
- **Retenção:** `appointments.retention_purge`, `privacy.retention_anonymize`, `retention.access_logs_purge`, `retention.stale_purge` (só contagens), `user.deactivated_inactivity`.

## Retenção da trilha
IP anulado após 6 meses (Marco Civil, Art. 15); linhas apagadas após 5 anos (`jobs/retention.ts`). O prazo de 5 anos do Art. 10 da Res. 15/2024 vale para o **registro de incidentes** (`incidents/log.md`), mantido à parte no git.

## Decisão: sem hash chain e sem âncora externa (proporcionalidade)
Não adotados agora. Motivos: ATPP, sem dado sensível, sem SIEM ou armazenamento WORM contratado; a própria retenção precisa apagar linhas e anular IPs, o que conflita com uma tabela append-only por trigger. Risco aceito: quem tiver a credencial do banco pode alterar a trilha sem deixar rastro.

Mitigações já presentes: credencial do banco só na Vercel e no `.env` local; ADM com 2FA; logs da plataforma (Vercel/Netlify) ficam fora do banco.

**Reavaliar** se surgir dado sensível, larga escala ou exigência contratual de estabelecimentos. Caminho: role de aplicação sem `UPDATE/DELETE` em `audit_logs`, job de retenção com role própria, e envio diário do último id + hash para armazenamento externo imutável.
