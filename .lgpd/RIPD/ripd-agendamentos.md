# RIPD — Agendamentos e contas do MarqueAqui

**Natureza:** ⚠️ **Preventivo — boa prática** (Art. 46, § 2º e Art. 50). Não é obrigação legal hoje: o teste cumulativo da Res. CD/ANPD nº 2/2022, Art. 4º, tem um critério específico (dados de crianças e adolescentes) mas **nenhum critério geral** (sem larga escala no pré-lançamento; agendar corte de cabelo não afeta de forma significativa direitos fundamentais). Não há norma específica de RIPD publicada (agenda regulatória 2025–2026).
**Controlador:** `[preencher nome completo]`, pessoa física, ATPP · **Canal:** `[preencher e-mail]`
**Versão:** 0.1 (2026-11-29) · **⏸ CHECKPOINT:** revisão jurídica e aprovação do controlador pendentes · **Reavaliar:** ao passar de alguns milhares de titulares, ao incluir pagamento, IA, chat ou conta para menores.

## 1. Contexto, finalidade e necessidade
- **Finalidade:** reservar horários em salões e barbearias e permitir que o estabelecimento atenda e gerencie a agenda.
- **Necessidade:** nome e telefone de quem será atendido são o mínimo para o estabelecimento reconhecer e contatar o cliente. Não há CPF, endereço, data de nascimento, pagamento nem dado sensível em campo estruturado.
- **Menores:** só aparecem como nome (e telefone do responsável) em agendamentos feitos pela conta de um adulto ou no balcão. Não têm conta (cadastro exige 18+).
- **Alternativas descartadas:** pedir idade ou documento do atendido (coletaria mais dado de menor sem benefício); conta para menores (exigiria consentimento parental e controles do ECA Digital).

## 2. Fluxo dos dados
Coleta (cliente no app ou equipe no balcão) → API na Vercel (EUA) → banco no Neon (EUA) → leitura pela equipe do estabelecimento (agenda, relatórios, CSV) e pelo cliente (meus agendamentos) → eliminação após 3 meses da data (`jobs/retention.ts`). Papéis e fornecedores em `data-map.md` e `vendors/`.

## 3. Base legal e direitos
Execução de contrato (Art. 7º, V) com o titular ou o responsável; melhor interesse do menor (Art. 14; Enunciado CD/ANPD nº 1/2023) em `eca-digital.md`. Direitos: autoatendimento (exportar, corrigir, excluir) e canal + ADM para equipe e balcão (`dsar/workflow.md`). Sem decisão automatizada (Art. 20 não se aplica).

## 4. Ameaças (LINDDUN)
| # | Categoria | Ameaça concreta |
|---|---|---|
| T1 | Linking / Identifying | Cruzar o telefone de um cliente de balcão entre empresas e montar histórico de onde ele frequenta |
| T2 | Detecting (inferência) | Serviço agendado ou texto livre (motivo de pausa, comentário, chamado) revelar dado de saúde ou outro dado sensível |
| T3 | Data disclosure — banco | Credencial do banco vazada expõe todos os agendamentos, inclusive nomes de menores |
| T4 | Data disclosure — exportação | CSV do gestor com nomes de clientes sai da plataforma e fica sem controle |
| T5 | Data disclosure — público | Avaliação pública expõe o primeiro nome e o comentário |
| T6 | Data disclosure — transferência | Dados armazenados nos EUA sem mecanismo do Art. 33 formalizado |
| T7 | Unawareness | Cliente de balcão (inclusive menor) não vê a política nem sabe a quem pedir |
| T8 | Non-compliance | Retenção não roda (sem `CRON_SECRET`) e os dados ficam além do prazo prometido |
| T9 | Acesso indevido interno | Equipe de um estabelecimento ver dados de outro, ou ADM abusar do acesso |

## 5. Matriz de risco (P × I, escala 1–3; risco = P×I)
| # | P | I | Risco | Controles existentes | Residual |
|---|---|---|---|---|---|
| T1 | 1 | 2 | 2 | busca por telefone só no ADM, com senha e auditoria; equipe só vê agendamentos da própria empresa; busca por e-mail minimizada | 1 — baixo |
| T2 | 2 | 2 | 4 | avisos "não informe dados de saúde"; pausas apagadas em 3 meses; chamados/feedbacks em 6 meses | 2 — baixo |
| T3 | 1 | 3 | 3 | TLS verificado; credencial só na Vercel; argon2id + pepper; tokens só em hash; retenção curta limita o volume | 2 — baixo (aceito) |
| T4 | 2 | 2 | 4 | exportação só para gestor, auditada; CSV mensal sem telefone (o documento de clientes afetados por desativação traz telefone, para avisar do cancelamento) | 3 — médio: cobrir nos termos B2B (item 14) |
| T5 | 2 | 1 | 2 | só primeiro nome; aviso no diálogo e na política; comentário apagado na exclusão | 1 — baixo |
| T6 | 3 | 2 | 6 | política informa os EUA e os fornecedores | **6 — alto até formalizar o Art. 33** (`transfers/README.md`) |
| T7 | 2 | 2 | 4 | aviso de privacidade no diálogo de balcão; canal na política; ADM busca por telefone | 2 — baixo após publicar o canal |
| T8 | 2 | 2 | 4 | job idempotente com auditoria de cada execução | **4 — médio até confirmar `CRON_SECRET`** |
| T9 | 1 | 2 | 2 | autorização por empresa revalidada a cada requisição; ADM com 2FA e trilha | 1 — baixo |

## 6. Conclusão
O tratamento é proporcional e de baixo risco para os titulares, **desde que** dois riscos residuais sejam fechados antes de operar com dados reais: **T6** (mecanismo de transferência internacional) e **T8** (`CRON_SECRET`). T4 depende do contrato com os estabelecimentos.

## 7. Aprovação ⏸
- Parecer jurídico: pendente
- Aprovação do controlador: pendente — data: ____
