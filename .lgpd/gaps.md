# Gaps LGPD — MarqueAqui

Data: 2026-11-21 · Revisado: 2026-11-29 · Base: `.lgpd/discovery.md`. "Lei" = exigência expressa; "Boa prática" = controle recomendado.

## Matriz de gap analysis

| Dimensão | Status | Evidência | Tipo |
|---|---|---|---|
| Inventário de dados e cookies/SDKs | OK (minuta) | `data-map.md` | Técnica + Governança |
| Base legal por atividade (Arts. 7º/11) | OK (minuta) | `legal-basis.md` + LIAs em `lia/` | Jurídica |
| Encarregado (Res. 18/2024) ou canal ATPP (Res. 2/2022, Art. 11) | PARCIAL | `encarregado.md`; link no rodapé e na política, mas `VITE_PRIVACY_EMAIL` e nome do responsável ainda são placeholders | Organizacional + Web |
| Direitos do titular / DSAR (Arts. 18–19) | OK (no código) | Autoatendimento (exportar/excluir); ADM anonimiza contas e dados de balcão; `dsar/workflow.md` | Técnica + Operacional |
| Consentimento | N/A | Nenhuma atividade depende de consentimento (`legal-basis.md`) | Jurídica |
| Criptografia em trânsito / repouso | OK (no código) | `security/encryption.md`: TLS com certificado verificado até o banco (corrigido 2026-11-29); repouso no Neon a confirmar | Técnica + validação externa |
| Segurança de acesso (RLS, senhas provisórias, limites, IP real) | OK (no código, ativar em produção) | `SECURITY-REVIEW.md`, revisão 2026-11-29 | Técnica |
| Trilha de auditoria sem PII | OK (no código) | `security/audit-logging.md`; hash chain não adotada (proporcionalidade, risco aceito) | — |
| Retenção, bloqueio e eliminação (Arts. 15–16) | OK (no código) | `retention.md`: todos os dados com prazo; **só roda em produção com `CRON_SECRET` (R3)** | Técnica |
| Terceiros por papel + contratos (Art. 39) | VALIDAÇÃO EXTERNA | `vendors/*.md` com papel e tier; DPAs públicos a arquivar | Contratual |
| Transferência internacional (Art. 33) | **GAP BLOQUEANTE** | `transfers/README.md`: EUA sem adequação; DPAs sem as cláusulas da ANPD; escolher caminho antes de dados reais | Contratual + Infra |
| Runbook e registro de incidentes (Res. 15/2024) | PARCIAL | runbook revisado, modelos ANPD/titular em `incidents/templates/`; papéis e contatos a preencher | Operacional |
| Política de privacidade (Art. 9º) | PARCIAL | Minuta em /privacidade com prazos, fornecedores e EUA; placeholders; sem revisão jurídica | Jurídica + Web |
| ROPA (Art. 37) | OK (minuta ⏸) | `ROPA.md`, modelo simplificado ATPP | Governança |
| RIPD (Art. 38) | OK (preventivo ⏸) | `RIPD/ripd-agendamentos.md`; não obrigatório hoje; riscos residuais T6 e T8 | Governança |
| ECA Digital (Lei 15.211/2025) | AVALIADO (preliminar) | `eca-digital.md`: não aplicável por falta do critério III; contas só 18+ | Produto + Jurídica |

## Revisão 2026-11-29 — achados

### P0 — a política publicada prometia o que o código não fazia (Art. 6º, VI; Art. 9º)
R1. ✅ Agendamentos de qualquer status apagados após 3 meses.
R2. ✅ Registros de acesso: `purgeAccessLogs` (sessões, tokens, IP da auditoria após 6 meses).
R3. ⏳ **`CRON_SECRET` precisa existir na Vercel.** Sem ele, `/internal/maintenance` responde 404 e nenhuma retenção roda em produção. Validação externa (leitura das variáveis da Vercel não autorizada nesta sessão).
R4. ✅ Avaliações públicas avisadas no diálogo e na política.
R5. ⏳ **Placeholders no ar:** `RESPONSIBLE` e `VITE_PRIVACY_EMAIL` (canal obrigatório para ATPP).

### P1
R6. ✅ ADM: "Anonimizar dados pessoais" na conta (após desativar) e busca/anonimização de clientes de balcão pelo telefone. Lógica compartilhada em `packages/database/src/privacy.ts`.
R7. ✅ ADM não reativa conta anonimizada (`isAnonymized`).
R8. ✅ Novo aceite: `termsAccepted` no usuário, `POST /auth/accept-terms` e `TermsDialog` obrigatório no portal (contas criadas pela equipe e mudança de `TERMS_VERSION`).
R9. ✅ Testes de integração (aceite, exportação, exclusão, RLS, anonimização no ADM) executados em 2026-11-29 num PostgreSQL 18 local: APP 30/30 com o papel restrito, ADM 16/16.
R10. ✅ Contas desativadas há 6 meses são anonimizadas pela retenção.

### P2
R11. ✅ Exportação inclui vínculos de profissional/gestor, expediente, pausas e a foto.
R12. ✅ Exportações CSV/DOC do gestor e do ADM registradas na auditoria.

## P0 — Exposição imediata / regulatória alta

> 2026-11-29: itens de engenharia 1–4b concluídos. Pendentes: 5 (e-mail do canal e nome do responsável), 6 (revisão jurídica da minuta).

### Engenharia (repositório)
1. ✅ Exclusão de conta e acesso aos dados.
2. ✅ E-mail fora do log de produção; `cookie` redigido no ADM.
3. ✅ Busca de cliente minimizada e auditada.
4. ✅ Aviso de privacidade no cadastro, no rodapé e no balcão.
4b. ✅ Menores: contas só 18+, avaliação em `eca-digital.md`.

### Jurídico / Organizacional
5. ⏳ **Canal de privacidade**: criar o e-mail, preencher `VITE_PRIVACY_EMAIL` na Netlify e `RESPONSIBLE` no código.
6. ⏳ **Revisão jurídica** da Política, dos Termos, do ROPA e das LIAs.
7. ✅ Runbook de incidente (preencher papéis e contatos).

## P1 — Fundamentos e contratos

### Engenharia
8. ✅ Sessões e tokens vencidos apagados na manutenção.
9. ✅ Prazos para o restante (`retention.md`): contas desativadas, notificações, feedbacks, chamados, pausas, auditoria (5 anos).
10. ✅ Fontes servidas pelo próprio site (`@fontsource-variable/*`); CSP sem Google.
11. ⏳ **Bloqueante:** banco no Neon `us-east-2` (EUA) sem mecanismo do Art. 33. Caminhos em `transfers/README.md`: cláusulas da ANPD com cada fornecedor, mover para a UE (adequação) ou para o Brasil (reduz).
11b. ⏳ Região da Vercel `gru1`: só junto com o banco no Brasil.

### Jurídico / Organizacional
12. ✅ (minuta) Mapa de dados e base legal. ⏳ Decidir o papel (controlador/operador) nos dados de balcão e nos relatórios.
13. ⏳ Arquivar os DPAs públicos (Neon, Vercel, Netlify) com data e pedir as cláusulas da ANPD (modelo de e-mail em `transfers/README.md`). Confirmar se `REDIS_URL` está em uso.
14. ⏳ Termos com os estabelecimentos (B2B): quem é controlador dos clientes de balcão e das exportações.

## P2 — Maturidade

15. Risco aceito: `/photos/:id` é enumerável, mas só há fotos de profissionais e gestores, que já são públicas na vitrine.
16. ✅ Exportações auditadas.
17. ✅ Aviso "não informe dados de saúde" nos campos livres (avaliação, chamado, feedback, motivo de pausa).
18. ✅ ECA Digital avaliado.
19. Botão para o cliente apagar a própria avaliação (hoje pelo canal).
20. ✅ RIPD preventivo feito (aprovação pendente).
21. ✅ Testes de integração rodaram (ver R9). Para repetir: banco de teste migrado + `TEST_DATABASE_URL` (papel `marqueaqui_app`) e `TEST_DATABASE_OWNER_URL`.
22. Guardar cópia dos peppers (`PASSWORD_PEPPER`, `ADMIN_EMAIL_PEPPER`) num cofre fora da Vercel.
