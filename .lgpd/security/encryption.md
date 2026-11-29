# Criptografia e chaves (L8a) — Art. 46

Data: 2026-11-29 · O Art. 46 exige medidas de segurança adequadas; protocolos e algoritmos abaixo são referência de engenharia, não texto de lei.

## Em trânsito
| Ponto | Situação | Evidência |
|---|---|---|
| Navegador → fronts (Netlify) | ✅ HTTPS + HSTS 1 ano | `app/frontend/netlify.toml`, `adm/frontend/netlify.toml` |
| Navegador → API | ✅ HTTPS + HSTS | `app/backend/src/plugins/security.ts`, `adm/backend/src/plugins/security.ts` |
| API → PostgreSQL (Neon) | ✅ **corrigido em 2026-11-29**: `sslmode=require` no postgres.js não conferia o certificado (aceitava intermediário). `createDatabase` agora usa `verify-full`; conexão testada com sucesso no Neon | `packages/database/src/client.ts`, `tests/ssl.test.ts` |
| Cookie de sessão | ✅ HttpOnly, Secure, SameSite=Strict | `auth.controller.ts` |

## Em repouso
| Item | Situação |
|---|---|
| Disco, snapshots e WAL do Neon | Validação externa: o Neon declara AES-256 em repouso no armazenamento; registrar a confirmação (documentação do provedor) junto ao DPA. Protege contra vazamento de disco, **não** contra credencial vazada |
| Senhas de usuários e admins | ✅ argon2id (19 MiB, t=2) + pepper; nunca reversível |
| Tokens de sessão e de redefinição | ✅ só o hash SHA-256 fica no banco |
| E-mail dos admins | ✅ só HMAC (`ADMIN_EMAIL_PEPPER`) |
| Segredo TOTP do ADM | ✅ AES-256-GCM, IV aleatório de 12 bytes, chave derivada por HKDF com rótulo próprio (`adm/backend/src/utils/secretbox.ts`) |
| Códigos de recuperação do 2FA | ✅ só HMAC |

## Cifragem por coluna (decisão)
**Não adotada, por proporcionalidade.** Não há dado sensível (Art. 11), CPF, dado financeiro ou de saúde em campo estruturado. Nome e telefone precisam ser lidos e buscados pela equipe do estabelecimento a todo momento; cifrá-los traria custo (chaves, KMS, índice cego) sem reduzir o risco principal, que é credencial de banco ou da aplicação vazada. Reavaliar se o produto passar a guardar dado sensível, documento ou pagamento.

## Segredos e chaves
| Segredo | Onde | Controle | Rotação |
|---|---|---|---|
| `DATABASE_URL` | Vercel / `.env` local (fora do git) | — | trocar no Neon em caso de incidente |
| `JWT_SECRET` | idem | mínimo 32 caracteres (validado no boot) | trocar encerra todos os tokens de acesso |
| `PASSWORD_PEPPER` | idem (APP e ADM iguais) | obrigatório em produção, mínimo 32 | **não rotacionar sem plano**: invalida todas as senhas |
| `ADMIN_EMAIL_PEPPER` | ADM | deriva a chave do TOTP | **não rotacionar sem plano**: invalida logins de admin e 2FA |
| `CRON_SECRET` | Vercel | mínimo 16 | livre |

- ✅ Nenhum `.env` com valor real está versionado (só `.env.example`).
- Recomendação (boa prática): guardar cópia dos peppers em um cofre (gerenciador de senhas) fora da Vercel. Perder o pepper impede todos os logins.

## Pendências (validação externa)
- Confirmar e arquivar a declaração do Neon sobre criptografia em repouso e backups.
- Conferir se as variáveis da Vercel estão marcadas como "Sensitive".
