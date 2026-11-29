# Ficha de fornecedor — Vercel (API serverless + cron)

Data: 2026-11-29 · Próxima revisão: 2027-11 (anual, tier alto)

- **Papel:** operador. Executa a API do APP (`app/backend/vercel.json`) e o cron diário de retenção; guarda logs de requisição.
- **Tier:** **Alto** — trata todos os dados em trânsito e IP nos logs; não armazena o banco.
- **Região:** sem `regions` no `vercel.json` → padrão da Vercel (EUA). A hospedagem do backend do ADM não está versionada: **confirmar**.
- **Contrato:** DPA padrão da Vercel. Não encontramos referência às cláusulas da ANPD: **verificar o texto vigente e arquivar cópia datada**.
- **Segurança:** HTTPS/HSTS; segredos em variáveis de ambiente (marcar como "Sensitive"); logs do Fastify sem `authorization` e `cookie`.
- **Retenção de logs:** definida pelo plano da Vercel (fora do repositório). Registrar em `retention.md`.
- **Transferência (Art. 33):** EUA → cláusulas da ANPD ou mudança de região (`gru1` Brasil ou `fra1` UE, junto com o banco). Ver `transfers/README.md`.
- **Status:** ⚠️ ressalva bloqueante até definir o mecanismo do Art. 33; confirmar `CRON_SECRET`.
