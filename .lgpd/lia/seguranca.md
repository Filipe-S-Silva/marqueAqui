# LIA — Segurança da plataforma (Art. 7º, IX e Art. 10, II)

Data: 2026-11-29 · Minuta para revisão jurídica.

1. **Finalidade legítima:** proteger contas contra invasão e abuso (força bruta, enumeração), investigar incidentes (Res. CD/ANPD nº 15/2024).
2. **Necessidade:** IP e navegador da sessão, contadores de tentativa, trilha de auditoria sem nome, e-mail ou telefone (`scrub` na escrita). Logs de servidor com `authorization` e `cookie` redigidos.
3. **Expectativa do titular:** prática comum e descrita na política ("Segurança e registros de acesso").
4. **Salvaguardas:** IP apagado da auditoria após 6 meses; sessões vencidas apagadas após 6 meses; trilha inteira apagada após 5 anos (`jobs/retention.ts`).
5. **Conclusão:** o legítimo interesse se sustenta.
