# LGPD Privacy Engineering Status

**Projeto**: MarqueAqui (marca EasyService&Cia, ainda sem CNPJ)
**Controlador**: pessoa física responsável (nome a preencher em LegalPages.tsx). Trocar por razão social + CNPJ ao formalizar.
**Cenário**: C (Híbrido) — código pronto, produto em lançamento sem estabelecimentos reais
**Enquadramento declarativo**: ATPP — startup (Res. 2/2022), declarado em 2026-11-21. Dados de crianças/adolescentes (critério específico); sem critério geral → não é alto risco hoje.
**Menores**: atendidos, mas sem conta própria (18+). Art. 14 aplicado; ECA Digital não aplicável (preliminar).
**Início**: 2026-11-21 · **Última atualização**: 2026-11-29
**Encarregado / Canal**: ATPP dispensado de Encarregado; canal por e-mail definido no código, **endereço ainda não preenchido**

## Escopo verificado vs. fora do repositório
- **Verificado no código**: schema, rotas e serviços do APP e ADM, jobs, logger, configs Vercel/Netlify, fronts, conexão TLS com o banco (testada).
- **Requer validação externa**: `CRON_SECRET` e `REDIS_URL` na Vercel, DPAs e cláusulas de transferência, região efetiva da Vercel, criptografia em repouso e janela de backup do Neon, retenção de logs das plataformas, processos humanos.

## Pipeline
- [x] L0 — Setup
- [x] L1 — Discovery + gaps
- [x] L2 — Mapa de dados (`data-map.md`)
- [x] L3 — Base legal (`legal-basis.md`, `lia/`)
- [~] L4 — Canal ATPP (`encarregado.md`; falta o e-mail)
- [x] L5 — Fornecedores e transferências (`vendors/*.md`, `transfers/README.md`) — **transferência para os EUA sem mecanismo: bloqueante**
- [x] L6 — Retenção + anonimização (`retention.md`)
- [x] L7 — ECA Digital (preliminar) / consentimento N/A
- [x] L8 — Criptografia (`security/encryption.md`) e trilha de auditoria (`security/audit-logging.md`)
- [x] L9 — DSAR (`dsar/workflow.md`)
- [x] L10 — Incidentes (runbook revisado + `incidents/templates/`)
- [ ] L11 — ROPA ⏸ minuta, aguarda revisão jurídica
- [ ] L12 — RIPD ⏸ preventivo pronto, aguarda aprovação
- [ ] L13 — Política e Termos ⏸ minuta no ar com placeholders, aguarda revisão jurídica
- [x] L14 — Relatório final (abaixo)

## Relatório final (2026-11-29)

### O que o código garante
Exportação e exclusão pelo titular; anonimização pelo ADM (contas e clientes de balcão); aceite e novo aceite dos termos com prova (versão + data); contas só 18+; retenção automática de todos os dados com prazo publicado; registros de acesso por 6 meses; trilha de auditoria sem dados de contato, incluindo exportações e cada execução da retenção; TLS com certificado verificado até o banco; senhas argon2id + pepper; fontes sem terceiros; avisos de privacidade no cadastro, no balcão, nas avaliações e nos campos livres.

### Bloqueios antes de operar com dados reais
1. **Transferência internacional (Art. 33):** escolher e formalizar um caminho de `transfers/README.md`.
2. **`CRON_SECRET` na Vercel:** sem ele nenhuma retenção roda.
3. **Canal e identificação:** criar o e-mail e preencher `VITE_PRIVACY_EMAIL`, `RESPONSIBLE` e `TRANSFER_BASIS` (`LegalPages.tsx`).
4. **Revisão jurídica:** Política, Termos, ROPA, RIPD e LIAs.
5. **Implantação de segurança:** aplicar as migrações 0004 e 0005 no Neon, ativar o papel `marqueaqui_app` do RLS e configurar `TRUST_PROXY` e `NETLIFY_PROXY_SECRET` (passo a passo em `SECURITY-REVIEW.md`, revisão 2026-11-29).

### Importante, mas não bloqueia
Arquivar DPAs; confirmar `REDIS_URL`; preencher papéis do runbook; contrato B2B com estabelecimentos; cópia dos peppers num cofre; botão para o cliente apagar a avaliação.

### Limites desta análise
Auditoria de código e de documentos; não substitui parecer jurídico nem comprova práticas operacionais ou configurações de produção fora do repositório.

## Artefatos
`discovery.md`, `gaps.md`, `data-map.md`, `legal-basis.md`, `lia/`, `encarregado.md`, `vendors/`, `transfers/`, `retention.md`, `eca-digital.md`, `security/`, `dsar/workflow.md`, `incidents/` (runbook, log, templates), `ROPA.md`, `RIPD/ripd-agendamentos.md`.
