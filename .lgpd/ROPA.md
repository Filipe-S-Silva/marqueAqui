# Registro das operações de tratamento (ROPA) — modelo simplificado ATPP

Art. 37 LGPD; Res. CD/ANPD nº 2/2022, Art. 9º. Data: 2026-11-29 · **MINUTA ⏸ CHECKPOINT: revisar com advogado(a) antes de considerar vigente.**

## Identificação
- **Controlador:** `[preencher nome completo]`, pessoa física (projeto MarqueAqui, marca EasyService&Cia, sem CNPJ). ATPP.
- **Canal de privacidade:** `[preencher e-mail]` (ver `encarregado.md`).
- **Operadores:** Vercel, Netlify, Neon e, se ativo, Upstash (ver `vendors/README.md`).

## Operações
| Operação | Finalidade | Dados | Titulares | Base legal | Compartilhamento | Transferência internacional | Retenção | Segurança |
|---|---|---|---|---|---|---|---|---|
| Contas de clientes (A1) | criar conta e agendar | nome, e-mail, telefone, senha (hash) | clientes 18+ | Art. 7º, V | operadores | EUA (mecanismo pendente) | ativa; anonimizada 6 meses após desativar | argon2id + pepper, bloqueio, HTTPS |
| Contas de equipe (A2) | operar a agenda do estabelecimento | nome, e-mail, telefone, foto, descrição, expediente, pausas | profissionais, gestores | Art. 7º, V | estabelecimento, público (foto/descrição) | EUA (mecanismo pendente) | igual a A1; pausas 3 meses | idem + controle por perfil |
| Agendamentos (A3, A4) | reservar e prestar o serviço | nome, telefone, serviço, data, preço | clientes, inclusive menores e clientes sem conta | Art. 7º, V; Art. 14 | estabelecimento | EUA (mecanismo pendente) | 3 meses após a data | acesso só da empresa do agendamento |
| Avaliações (A6) | orientar clientes | nota, comentário, primeiro nome | clientes | Art. 7º, IX (LIA) | público | EUA (mecanismo pendente) | enquanto a conta existir | — |
| Suporte e feedback (A7) | atender usuários | texto livre | usuários | Art. 7º, V | equipe ADM | EUA (mecanismo pendente) | 6 meses | ADM com 2FA |
| Segurança e registros (A9, A11) | proteger contas; cumprir Marco Civil | IP, navegador, data/hora, trilha sem contato | todos | Art. 7º, II e IX | operadores | EUA (mecanismo pendente) | IP 6 meses; trilha 5 anos | redact em log, auditoria |
| Direitos do titular (A12) | atender Arts. 18–19 | cópia dos dados, pedidos | todos | Art. 7º, II | — | EUA (mecanismo pendente) | trilha 5 anos | senha exigida na exclusão |

## Pontos a confirmar na revisão
- Papel na atividade A4 (balcão) e nos relatórios do gestor: plataforma como operadora do estabelecimento? Exige contrato B2B (item 14 de `gaps.md`).
- Mecanismo de transferência para os EUA (ver `transfers/README.md`).
- RIPD preventivo em `RIPD/ripd-agendamentos.md` (não obrigatório hoje; aprovação pendente).
