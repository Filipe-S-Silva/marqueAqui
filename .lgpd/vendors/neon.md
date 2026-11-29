# Ficha de fornecedor — Neon (PostgreSQL)

Data: 2026-11-29 · Próxima revisão: 2027-05 (semestral, tier crítico)

- **Papel:** operador (Art. 39). Armazena o banco inteiro em nome do controlador.
- **Tier:** **Crítico** — todos os dados pessoais, inclusive de menores (nome em agendamentos).
- **Dados:** todas as tabelas de `data-map.md`.
- **Região:** `aws-us-east-2` (EUA), confirmada pela `DATABASE_URL`. A região é fixa por projeto: mudar exige criar outro projeto e migrar os dados. Há relato de região `aws-sa-east-1` (São Paulo) disponível: **confirmar no painel**.
- **Contrato:** DPA público ([neon.com/pdf/DPA.pdf](https://neon.com/pdf/DPA.pdf)), montado sobre as cláusulas-padrão **europeias**; não encontramos menção à LGPD nem às cláusulas da ANPD. Arquivar cópia datada.
- **Segurança (Art. 46):** TLS com verificação de certificado (`verify-full`, desde 2026-11-29); criptografia em repouso declarada pelo provedor (confirmar no portal de segurança); credencial só na Vercel e no `.env` local.
- **Eliminação (Art. 18, § 6º):** dado apagado continua no histórico de WAL/restauração (PITR) até o fim da janela do plano. Registrar a janela em `retention.md`.
- **Transferência (Art. 33):** EUA, sem decisão de adequação → precisa de cláusulas-padrão da ANPD (Res. 19/2024, Anexo II) ou de mudança de região. Ver `transfers/README.md`.
- **Status:** ⚠️ **ressalva bloqueante** para dados reais até definir o mecanismo do Art. 33.
