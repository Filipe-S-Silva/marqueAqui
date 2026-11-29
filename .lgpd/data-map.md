# Mapa de dados — MarqueAqui (L2)

Data: 2026-11-29 · Fonte: `packages/database/src/schema.ts`, rotas e serviços do APP e do ADM. **Minuta**: papéis (controlador/operador) dependem da decisão jurídica do item 12 de `gaps.md`.

Controlador da plataforma: pessoa física responsável (sem CNPJ; ATPP). Estabelecimentos (salões, barbearias) usam a plataforma para atender os próprios clientes.

## Atividades de tratamento

| # | Atividade | Titulares | Dados | Fonte | Onde fica | Compartilhado com | Retenção | Papel provável |
|---|---|---|---|---|---|---|---|---|
| A1 | Conta de cliente | clientes 18+ | nome, e-mail, telefone (opcional), hash de senha, último login, aceite dos termos | titular | `users` | Vercel, Neon | ativa; desativada após 45 dias sem login; anonimizada 6 meses depois ou na exclusão | controlador |
| A2 | Conta de equipe | profissionais, gestores | nome, e-mail, telefone, foto, descrição, expediente, pausas (motivo livre), vínculos | gestor/ADM e titular | `users`, `user_photos`, `barbers`, `shop_managers`, `working_hours`, `breaks` | Vercel, Neon; foto e descrição públicas | igual a A1; pausas 3 meses após a data | controlador |
| A3 | Agendamento online | cliente e quem será atendido (pode ser menor) | nome, telefone, serviço, data/hora, preço | titular | `appointments` | estabelecimento, Vercel, Neon | 3 meses após a data | controlador (plataforma) + estabelecimento (atendimento) — **decidir** |
| A4 | Agendamento de balcão | clientes sem conta (podem ser menores) | nome, telefone | equipe do estabelecimento | `appointments` (`client_id` nulo) | estabelecimento, Vercel, Neon | 3 meses após a data | estabelecimento controlador, plataforma operadora — **decidir** |
| A5 | Busca de cliente pela equipe | clientes | nome; foto, telefone e data de cadastro só se já atendido na empresa | `users` | — | estabelecimento | não guarda (auditoria `client.lookup`) | controlador |
| A6 | Avaliações | clientes | nota, comentário, primeiro nome (público), serviço e data | titular | `shop_reviews` | público (página do estabelecimento) | enquanto a conta existir; comentário apagado na exclusão | controlador |
| A7 | Feedback e suporte | todos os usuários | texto livre | titular | `platform_feedbacks`, `support_tickets`, `ticket_messages` | equipe do ADM | 6 meses (feedback desde a criação; chamado desde o encerramento) | controlador |
| A8 | Notificações | todos os usuários | título, mensagem, dados do agendamento afetado | sistema | `notifications` | — | 6 meses | controlador |
| A9 | Segurança e registros de acesso | todos os usuários | IP, navegador, data/hora, hash de tokens, contadores de tentativa | sistema | `sessions`, `password_reset_tokens`, `audit_logs`, rate limit (memória ou Upstash), logs da Vercel/Netlify | Vercel, Netlify, Neon, Upstash | 6 meses (IP); trilha sem dados de contato 5 anos | controlador |
| A10 | Relatórios do gestor | clientes do estabelecimento | nome do cliente, serviço, data, valor (CSV/DOC) | `appointments` | arquivo baixado pelo gestor | estabelecimento | fora da plataforma após o download (auditoria `appointments.export`) | estabelecimento |
| A11 | Administração (ADM) | equipe interna, usuários | nome e HMAC do e-mail do admin, IP, 2FA cifrado; exportação de usuários | sistema | `admins`, `admin_sessions`, `admin_audit`, `admin_challenges` | Vercel, Neon | trilha 5 anos | controlador |
| A12 | Direitos do titular | todos | cópia dos dados (JSON), exclusão/anonimização | titular, canal | `/auth/account/*`, ADM | — | auditoria `privacy.*`, `user.anonymize`, `user.walkin_*` | controlador |

Dado sensível (Art. 5º, II): nenhum campo estruturado. Texto livre (comentários, chamados, motivo de pausa) pode receber dado de saúde por acidente: os campos têm aviso.

## Cookies, armazenamento local e SDKs

| Item | Tipo | Finalidade | Duração |
|---|---|---|---|
| `mq_refresh` | cookie próprio, HttpOnly, SameSite=Strict | manter a sessão | até expirar ou sair |
| `localStorage` (tema) | armazenamento local | preferência claro/escuro | até o usuário limpar |
| Fontes | arquivos do próprio site (`@fontsource-variable/*`) | tipografia | — |

Sem analytics, pixels, APM ou cookies de terceiros. Link `wa.me` só abre o WhatsApp quando o visitante clica.
