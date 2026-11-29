# Ficha de fornecedor — Netlify (fronts + proxy /api)

Data: 2026-11-29 · Próxima revisão: 2027-11 (anual, tier alto)

- **Papel:** operador. Serve os dois fronts e encaminha `/api` para a API (o corpo das requisições, com dados pessoais, passa pela Netlify).
- **Tier:** **Alto** — dados em trânsito no proxy e IP do visitante nos logs de acesso.
- **Região:** CDN global; sede e processamento principal nos EUA.
- **Contrato:** DPA público ([netlify.com/pdf/netlify-dpa.pdf](https://www.netlify.com/pdf/netlify-dpa.pdf), atualizado em 13/11/2026), com mecanismos para UE (Data Privacy Framework / cláusulas europeias) e Reino Unido; não encontramos seção sobre LGPD. Arquivar cópia datada.
- **Segurança:** HTTPS, HSTS, CSP restritiva (`netlify.toml`), sem scripts de terceiros.
- **Redução possível:** o front chamar a API direto (`VITE_API_URL`) em vez do proxy `/api` tiraria os dados de formulário da Netlify (os logs com IP continuariam).
- **Transferência (Art. 33):** EUA → cláusulas da ANPD. Ver `transfers/README.md`.
- **Status:** ⚠️ ressalva bloqueante até definir o mecanismo do Art. 33.
